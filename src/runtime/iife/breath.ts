// CDN build: load runtime.iife.js first, then this file → registers motionary/runtime/breath and adds its API to window.MotionaryRuntime.
import { register } from '../registry';
import { breath } from '../breath';
export * from '../breath';
register(breath);
