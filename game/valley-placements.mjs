// World-space positions shared by the scene and its walkability rules.
const lock=items=>Object.freeze(items.map(Object.freeze));
export const inkCast=lock([[9.48,-7.55,-.25,'farmer'],[6.85,-7.40,-.18,'host']]);
export const toonCast=lock([[9.55,-3.89,-.29,'farmer'],[6.85,-7.4,-.35,'host']]);
export const castRadius=role=>role==='farmer'?.46:.49;
