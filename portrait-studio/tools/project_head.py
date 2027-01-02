"""Blender construction only. No rendering or modification of painted assets."""
import json
import math
import sys
from pathlib import Path
import bpy
from mathutils import Euler, Vector
from bpy_extras.object_utils import world_to_camera_view

out = Path(sys.argv[sys.argv.index("--")+1])
scene = bpy.context.scene
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.resolution_x = scene.render.resolution_y = 1254
scene.render.resolution_percentage = 100
bpy.ops.object.camera_add(location=(0, 0, 20))
camera = scene.camera = bpy.context.object
camera.data.type = "ORTHO"
camera.data.ortho_scale = 12.54

# Head coordinates are right, down, toward the viewer before rotation.
angles = [-9, -42, 6]
rotation = Euler(tuple(map(math.radians, angles)), 'XYZ')
origin = Vector((-.29, 2.87, 0))
# Height, half-width, anterior pole, sagittal radius, in hundredths of a unit.
rings = [(-295, 40, 58, 56), (-270, 130, 145, 140), (-212, 211, 207, 214),
         (-140, 252, 251, 266), (-70, 274, 264, 294), (0, 281, 262, 300),
         (38, 277, 251, 285), (78, 274, 246, 265), (131, 261, 264, 250),
         (175, 245, 263, 226), (211, 218, 266, 192), (245, 182, 268, 148),
         (288, 145, 260, 111), (329, 89, 262, 69), (365, 21, 260, 18)]
samples = 48
verts = []
for y, width, front, radius in rings:
    for j in range(samples):
        phase = 2*math.pi*j/samples
        verts.append((width*math.sin(phase), y, front-radius*(1-math.cos(phase))))
faces = []
for i in range(len(rings)-1):
    for j in range(samples):
        a, b = i*samples+j, i*samples+(j+1)%samples
        faces.append((a,a+samples,b+samples,b))

def local(p):
    return Vector((p[0],-p[1],p[2]))/100

def model(name, points, polygons):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([local(p) for p in points], [], polygons)
    obj = bpy.data.objects.new(name,mesh)
    scene.collection.objects.link(obj)
    obj.location = origin
    obj.rotation_euler = rotation
    obj.display_type = 'WIRE'
    return obj

head = model("Lark cranial and jaw sections",verts,faces)
def surface(x,y):
    for a,b in zip(rings,rings[1:]):
        if a[0]<=y<=b[0]:
            t=(y-a[0])/(b[0]-a[0])
            w,f,r=[v+(u-v)*t for v,u in zip(a[1:],b[1:])]
            return f-r*(1-math.sqrt(1-(x/w)**2))
    raise ValueError(y)

pins = {}
def pin(key,x,y,relief=0):
    pins[key]=(x,y,surface(x,y)+relief)

for side,sign in [('l',-1),('r',1)]:
    # A convex cornea stands slightly proud of each socket.
    for key,x,y,z in [('inner',46,91,0),('outer',184,73,0),('top',112,48,6),
                      ('bottom',110,107,6),('pupil',111,78,10),
                      ('browIn',45,16,2),('browPeak',126,-9,3),('browOut',197,12,0),
                      ('cheek',151,137,4),('lip',84,233,0)]:
        # Recess the far socket and follow the visible canthus around the temple.
        if side=="l":
            y,z={"outer":(62,-1),"top":(50,4),"bottom":(108,-3),"inner":(91,-7),"pupil":(78,3)}.get(key,(y,z))
        pin(side+key,sign*x,y,z)
    for key,x,y,z in [('rimIn',29,81,21),('hinge',197,74,32)]:
        pin(side+key,sign*x,y,z)
    for name,dy in [('high',-66),('low',80)]:
        a,b=pins[side+'rimIn'],pins[side+'hinge']
        pins[side+name]=tuple((u+v)/2+d for u,v,d in zip(a,b,(0,dy,0)))
pin('root',0,95,4)
pin('tip',0,160,47)
pin('nostril',25,175,17)
pin('base',0,181,19)
pin('philtrum',0,205,4)
pin('lip',0,231,7)
pin('open',0,301,2)
pin('closed',0,252,3)
pin('chin',0,364)
pin('bridge',0,68,29)
pins['ear']=(260,48,42)
pins['lobe']=(238,181,29)
model("Nasal relief",[pins[k] for k in ['root','tip','nostril','base']],[(0,1,2),(1,3,2)])
for key,p in pins.items():
    marker = bpy.data.objects.new(key,None)
    scene.collection.objects.link(marker)
    marker.parent=head
    marker.location=local(p)
    marker.empty_display_size=.04
bpy.context.view_layer.update()

def project(p):
    u,v,d=world_to_camera_view(scene,camera,head.matrix_world @ local(p))
    return [round(u*1254,3),round((1-v)*1254,3),round(d,5)]

# Retain the front sections of the cage as construction guides.
wire = [[project(verts[i*samples+j%samples]) for j in range(-6,17)]
        for i in range(len(rings))]
data=dict(angles=angles,origin=list(origin),rings=rings,points=pins,
          image={k:project(p) for k,p in pins.items()},wire=wire)
(out/'projection.json').write_text(json.dumps(data,indent=2)+'\n')
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'head.blend'),compress=True)
