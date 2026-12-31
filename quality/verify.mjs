import {verify} from './package.mjs';
const {id,digest}=verify(process.argv[2],process.argv[3]);
console.log('Verified',id,digest);
