// One approved model generation for every region of the main story runtime.
export const HIZUKI_FIELD_DIR='authoring/hizuki-c2/2026-12-17/field';
export const HIZUKI_FIELD_FILES=Object.freeze({
 mesh:'hizuki-c2-mesh.bin',motion:'hizuki-c2-motion.bin',
 tea:'hizuki-c2-tea.bin',eyes:'hizuki-eye-paint.png',
});
export const hizukiFieldAsset=key=>new URL('../'+HIZUKI_FIELD_DIR+'/'+HIZUKI_FIELD_FILES[key],import.meta.url);
