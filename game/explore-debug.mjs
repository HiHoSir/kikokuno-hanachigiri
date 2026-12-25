// Separate read-only-to-production-save exploration switch. Scripted story
// encounters are not random encounters and remain available for story checks.
export const readExploreDebug=query=>new URLSearchParams(query).get('exploreDebug')==='1';
export const randomEncountersEnabled=query=>!readExploreDebug(query);
