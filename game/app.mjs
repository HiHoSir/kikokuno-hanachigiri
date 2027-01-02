import {ENISHI_COST,ENISHI_NAME,ENISHI_HERMIT,ENISHI_TEACH_PAGES,ENISHI_REPEAT_PAGES,enishiVisit,enishiLearned,learnEnishi,enishiHermitPresent} from './enishi-progress.mjs?v=enishiWarp1';
import {enishiDestinations,planEnishiWarp} from './enishi-travel.mjs?v=enishiWarp1';
import {hiddenFortune,fortunateCriticalChance,fortunateDropMultiplier} from './hidden-fortune.mjs?v=firstAwakening1';
import {fuujinLearned,fuujinFlight} from './fuujin.mjs?v=fuujin1';
import {seaBattleAnchors,seaBattleCamera,seaBattleSite,seaMeleeClock} from './sea-battle-layout.mjs?v=fieldAudit1';
import {mountForestStoryVision,forestVisionDuration,forestContractShot} from './forest-story-vision.mjs?v=firstAwakening1';
import {FOREST_ENEMY_DEFS} from './forest-enemies.mjs?v=hermitCoastEncounter1';
import {ailmentLabels} from './battle-ailments.mjs';
import {mountForestAtmosphere} from './forest-atmosphere.mjs?v=firstAwakening1';
import {FOREST_CONTRACT_FLAG,windRoadDialogue,sawaneReturnDialogue} from './npc-narrative.mjs?v=enishiWarp1';
import {buildForestLocal} from './forest-dungeon-scene.mjs?v=firstAwakening1';
import {forestLocalZone,forestLocalWalkable,walkForestLocal} from './forest-dungeon-layout.mjs?v=fieldAudit1';
import {forestLocalStory,forestVillageTestimony,forestEncounterSafe,forestEncounterSite,forestConfrontation,advanceForestChapter,forestContinuationStep,planForestStoryWalk,FOREST_AFTER_VICTORY_PAGES,FOREST_REWARD_PAGES,FOREST_ANGER_FLAG,FOREST_WOODCUTTER_MARKER} from './forest-dungeon-story.mjs?v=firstAwakening1';
import {buildWoodworkVillage} from './woodwork-village-scene.mjs?v=enishiWarp1';
import {WOODWORK_VILLAGE,walkWoodworkVillage} from './woodwork-village-layout.mjs?v=enishiWarp1';
import {KYUBI_POSITION,kyubiAvailable,kyubiConversation,BAMBOO_FLASK_ID,BAMBOO_FLASK_NAME,BAMBOO_FLASK_HEAL} from './kyubi-shell-event.mjs?v=fieldAudit1';
import {settleKyubiRewards} from './kyubi-shell-rewards.mjs?v=gearIdentity1';
import {moonShellCount,MOON_SHELL_NAME,TIDE_BELL_ID,TIDE_BELL_NAME,TIDE_BELL_DESCRIPTION,tideBellSignal} from './moon-shells.mjs?v=fieldAudit1';
import {mountMoonShellGlints} from './moon-shell-glint.mjs?v=fieldAudit1';
import {safeExplorationPose,isExplorationEyeClear,safeBoatExplorationPose} from './exploration-camera-clearance.mjs?v=boatCameraClear1';
import {createNpcPassage,walkWithAssist,playerObstaclePolicy,playerObstacleIndex} from './player-walk.mjs?v=walkAssist1';
import {launchMode} from './release-mode.mjs?v=actorShadowTrial1';
import {FOREST_SITES,FOREST_WARAJI,warajiEncounter} from './forest-region.mjs?v=fieldAudit1';
import {INNER_PORTS,INNER_BOAT_SPEED,innerHullClear,innerPortAt,innerBoatFrame,innerPortTravel,steerInner,innerShoreAt,innerPortBoardable,validateInnerMooring,innerRescueDock} from './inner-sea-route.mjs?v=fieldAudit1';
import {VESSELS,canBoardVessel} from './sea-vessel-stage.mjs?v=coastalBoat1';
import {EAST_PORT_GATE,EAST_PORT,EAST_PORT_SHRINE} from './east-port-layout.mjs?v=villageLife1';
import {hizukiBattlePose} from './hizuki-battle-pose.mjs?v=hizukiPose1';
import {WIND_TENGU,WIND_TENGU_TRIGGER,windBridgePoint,windTenguEvent,windTenguAftermathEvent,windTenguSurvivesVictory,windTenguAftermathPose,windChildrenAt,windKitePose,WIND_GUARD_PAGES,WIND_TENGU_BEFORE,WIND_TENGU_AFTER,WIND_TENGU_CRANE,WIND_TENGU_CHILDREN,WIND_TENGU_RECONCILE} from './wind-tengu-event.mjs?v=villageLife1';
import {mountWindBondScene} from './wind-tengu-bond-scene.mjs?v=walkAssist1';
import {WIND_FLAGS,windChapterStage,advanceWindChapter,windCluePages,windRecruitPages} from './wind-chapter-story.mjs?v=fieldAudit1';
import {shirotaeGrowth,createShirotaeProgress,settleShirotaeGrowth} from './shirotae-growth.mjs?v=gearIdentity1';
import {mountShirotae,SHIROTAE_MODEL} from './tenyo-shirotae.mjs?v=fieldAudit1';
import {createPartyTrail} from './party-trail.mjs?v=bridgeVillageSeparate1';
import {chooseCompanionBattlePosition,companionViewScore} from './party-battle-placement.mjs?v=partyPolish1';
import {partyCommandVisible,partyCommandEnabled,partyCommandChoice} from './party-field-commands.mjs?v=firstAwakening1';
import {roomExteriorPoint,crossedRoomEntrance} from './room-entrances.mjs?v=enishiWarp1';
import {conversationForegroundTargets} from './conversation-foreground.mjs?v=bambooFlask1';
import {updateNpcFacing} from './npc-conversation.mjs?v=npcShared1';
import {WIND_DOSOJIN} from './wind-road-stops.mjs?v=villageLife1';
import {loadNaturalBedrockTexture} from './natural-bedrock.mjs?v=cliffPass1';
import {installLocalDirectionalShadows,releaseLocalDirectionalShadow,localShadowProfile} from './local-directional-shadow.mjs?v=terrainShadow1';
import {createActorDirectionalShadow,actorShadowVertexGLSL,actorShadowVertexAssignGLSL,actorShadowFragmentGLSL} from './actor-directional-shadow.mjs?v=actorShadowTrial1';
import {createPerformanceHUD} from './performance-hud.mjs?v=actorShadowTrial1';
import {buildConnectedWind,buildWindField,buildBridgeVillage,buildEastPort} from './wind-field-scene.mjs?v=enishiWarp1';
import {WIND_START,WIND_STOPS,WIND_JOIN_START,WIND_LOCAL_BACK,WIND_BRIDGE,WIND_VILLAGE,VILLAGE_GATES,walkBridgeVillage,walkEastPort,windWalkable,windTerrain,innerSeaTerrain,innerSeaFootWalkable,walkWind,continuousWalkable,walkContinuous,toWindAtlas,toContinuousWorld,inWindRegion} from './wind-field-model.mjs?v=villageLife1';
import {windAction,windMarkers,WIND_MARKERS,windEncounterSafe,windEncounterSite} from './wind-field.mjs?v=enishiWarp1';
import {WIND_INSPECT_PAGES,WIND_TEA_CHOICES,WIND_TEA_PRICE,WIND_TEA_HP,WIND_TEA_MP,windTeaAction} from './wind-field-text.mjs?v=firstAwakening1';
import {createWorldFramePacer} from './world-frame-pacing.mjs?v=worldAtlasPace1';
import {readExploreDebug,randomEncountersEnabled} from './explore-debug.mjs?v=worldExpedition1';
import {bindGraphicsContext} from './graphics-context.mjs?v=battleLoadStable1';
import {bindPortraitSwipe} from './portrait-swipe.mjs?v=tapAction1';
import {bindControlsGuide} from './controls-guide.mjs?v=controlsGuide3';
import {PARAMETER_NAMES,parameterText,battleVitalText} from './parameter-labels.mjs?v=parameterLabels2';
import {createDialogue,advanceDialogue,dialogueHint,placeDialogue,battleViewport,bindDialogueTap} from './dialogue-ui.mjs?v=battleCameraOriginal1';
import {makeContactShadow,placeContactShadow,actorLightProfile} from './contact-light.mjs';
import {ITEM_DEFS,CARRY_LIMIT,BAG_LIMIT,countItem,carriedTotal,transferItem,migrateInventory,itemDescription,canUseItem} from './inventory.mjs?v=gearExplore1';
import {LOOT,claimLoot,fieldLootTarget} from './exploration-loot.mjs?v=gearIdentity1';
import {HERO_ARTS,enemyArtAttacks} from './combat-arts.mjs?v=seaBattle1';
import {enemySpriteFrame} from './enemy-sizes.mjs?v=enemyRegions1';
import {readDebugConfig,debugBattleStats,debugLiveStats,debugBattleRolls,debugMenuURL,debugGameURL,DEBUG_ROLLS} from './debug-battle.mjs?v=gearIdentity1';
import {debugBattleArena} from './debug-arena.mjs?v=gearIdentity1';
import {rollBattleEvasion,battleImpactCue,dodgeEnvelope} from './battle-impact.mjs?v=fuujin1';
import {markerNear,MARK_REACH,unobstructedInteraction} from './interaction-range.mjs?v=fieldAudit1';
import {clearEncounterFootprint,encounterRadius} from './encounter-habitats.mjs?v=hermitCoastEncounter1';
import {bindDaylightWater} from './daylight-sky.mjs?v=waterSky1';
import {areaCaptionName,createArrivalCaption} from './arrival-caption.mjs?v=enishiWarp1';
import {GUARDIAN_EMERGENCE_SECONDS,guardianStoryPose} from './guardian-emergence.mjs?v=guardianRise1';
import {bondInstruments,WATER_INSTRUMENT_PAGES,EARTH_INSTRUMENT_PAGES,WIND_INSTRUMENT_PAGES} from './bond-instruments.mjs?v=firstAwakening1';
import {walkingTransition} from './map-transitions.mjs?v=enishiWarp1';
import {repairShot,REPAIR_SECONDS} from './earth-repair.mjs?v=fieldAudit1';
import {createClayPace,claySafe,clayEncounterSite} from './clay-dungeon.mjs?v=firstAwakening1';
import {isEarthZone,earthAction,walkEarth,earthWalkable,earthResumePosition,EARTH_RESIDENTS,EARTH_START,EARTH_CRACK_LOOK,EARTH_WORLD_CRACK,EARTH_NEXT_RETURN,CLAY_START,CLAY_WORKSITE,CLAY_SITE,CLAY_TRACE,CLAY_CACHES,GUARDIAN_AT,GUARDIAN_LOOK,EARTH_BOSS,EARTH_DISPLAY_BELL,EARTH_BELL_RING_SECONDS,EARTH_BOND_PAGES,EARTH_TRAVELLER_PAGES,EARTH_BEFORE_BATTLE_PAGES,EARTH_AFTER_BATTLE_PAGES,EARTH_BRIEFING_IDS,guardianArrival,earthBriefedFromSave,earthPages} from './earth-journey.mjs?v=fieldAudit1';
import {loadClayTextures} from './clay-scenery.mjs?v=fieldAudit1';
import {buildEarthScene} from './earth-scene.mjs?v=enishiWarp1';
import {PIER_LOOK as WEST_DOCK,FAR_LOOK,FAR_STONE,FAR_WORLD,onFarPier,VOYAGE_SECONDS,voyagePose,TRACE_PAGES} from './lake-voyage.mjs?v=boatMotion1';
import {installFurigana,furiganaEnabled,setFuriganaEnabled,setRubyText} from './furigana.mjs?v=enishiWarp1';
import {SHIROTAE_POSITION,SHIROTAE_FLAGS,shirotaeBeat} from './tenyo-shirotae-story.mjs?v=fieldAudit1';
import {SHRINE_GATES,SHRINE_START,SHRINE_YAW,shrinePose,stepShrine,shrineAction,shrineMarkers,shrineCrossing,islandShrineCrossing} from './tenyo-sanctum.mjs?v=fieldAudit1';
import {buildTenyoSanctum} from './tenyo-sanctum-scene.mjs?v=enishiWarp1';
import {rollRareEquipment,settleRareEquipment} from './rare-equipment-drops.mjs?v=gearIdentity1';
import {GEAR_GOODS,equipmentEmpty,equipmentCopy,equipmentAction,equippedHero,equippedActor,selectEquipment,gearShopView,shirotaeAttackTint,ensureStarterGear,encounterPaceMultiplier,equipmentHeartMultiplier,equipmentRunMultiplier,equipmentRareDropMultiplier,TSUKUMO_PARTS} from './equipment.mjs?v=gearIdentity1';
import {shopTradeView,commitTrade as settleShopTrade,equipTrade as settleShopEquip} from './shop-transactions.mjs?v=gearIdentity1';
import {renderEquipmentPage,inventoryTransferTargets} from './equipment-menu.mjs?v=gearIdentity1';
import {buildHanagasumino} from './hanagasumino-return-scene.mjs?v=fieldAudit1';
import {ISLAND_YAW,ISLAND_GATE,ISLAND_LANDMARKS,islandPose,islandAction,stepIsland} from './hanagasumino-return.mjs?v=fieldAudit1';
import {mirrorJourney} from './mirror-journey.mjs?v=fieldAudit1';
import {MIZUCHI_BOSS,challengePages,bondPages,afterBondPages} from './mizuchi-story.mjs?v=mizuchiBoss1';
import {BOND_SECONDS,mountFlowerBond} from './flower-bond.mjs?v=tenguBond1';
import {mizuchiBeat,mizuchiShot,mizuchiReveal} from './mizuchi-encounter.mjs?v=fieldAudit1';
import {createSceneCloseups,waterwheelSubjects} from './readable-shots.mjs?v=readableShots1';
import {finishRegionalGround} from './sawane-regional-art.mjs?v=fieldAudit1';
import {loadValleyTreeAtlas} from './sawane-valley-style.mjs?v=walkAssist1';
import {loadComposedCrowns} from './sawane-composed.mjs?v=walkAssist1';
import {fieldRecovery} from './field-recovery.mjs?v=firstAwakening1';
import {bindExplorationMenu,renderMenuParty,inventoryLocations,KEY_INVENTORY_LOCATION,setMenuLayer} from './exploration-menu.mjs?v=menuOverlay1';
import {battleCall,addBattleBreathingRoom,rollBattleCritical,ENEMY_ANTICIPATION,battleHudVisibility} from './battle-window.mjs?v=firstAwakening1';
import {LAKE_INN,EARTH_INN,BRIDGE_INN,EAST_PORT_INN,innCheckpoint,innIdentity,settleDefeat,settleRescueParty} from './inn-checkpoint.mjs?v=enishiWarp1';
import {createLakeRooms} from './lake-rooms.mjs?v=gearIdentity1';
import {INN_PRICE,travelProceeds,restAtLakeInn,villagerRelief,buyShopItem,shopItems} from './lake-economy.mjs?v=firstAwakening1';
import {portraitCenterShift,applyWalkingLens,localExplorationPose,explorationLens,roadsideExplorationFrame,roadsideInputYaw} from './walking-camera.mjs?v=villageLife1';
import {heroGrowth,settleBattleGrowth} from './hero-growth.mjs?v=gearIdentity1';
import {WHITE_ARTS,SWORD_ARTS,battleAilments,battleOpeningLog,battleRewardIds,battleEnemyTargetName,start as startLab,dispatch as dispatchLab,phase as phaseLab} from './runtime/combat-lab/state.mjs?v=firstAwakening1';
import {createBattleClock} from './runtime/combat-lab/battle-clock.mjs?v=battleEvade1';
import {OPENING_ITEMS,openingVitals,commandGroup,commandChoice,commandEnabled,SPELL_NAME,ITEM_NAME} from './field-commands.mjs?v=firstAwakening1';
import {flowerStormCue} from './flower-storm-fx.mjs?v=flowerStorm2';
import {leapBrushCue,brushContact,createLeapBrush,criticalBrushCue,CRITICAL_BRUSH_MS} from './field-leap-brush.mjs?v=firstAwakening1';
import {jumpAttackPose,jumpBattleTiming} from './field-jump-attack.mjs?v=enemyScale1';
import {fieldCommandShot,fieldCombatShot,fieldBattleCut,encounterRetreat,fieldEnemyReveal,fieldFoeOpacity,fieldEnemyReaction,fieldEnemyHitHop} from './field-combat-plan.mjs?v=battleCameraOriginal1';
import {addOldRoadPuddle} from './foothill-brook-render.mjs?v=fieldAudit1';
import {ENEMIES,OPENING_HERO,findEncounter} from './opening-encounters.mjs?v=gearIdentity1';
import {createOverlandPace,isOverlandEncounterSafe,overlandEncounterSite,worldUsesWindEncounters} from './overland-encounters.mjs?v=villageLife1';
import {createFoothillPace,foothillEncounterSite} from './random-foothill.mjs?v=openingEncounter1';
import {createEncounterActor,prepareBattleActor,enemySpriteSpec} from './opening-encounter-actor.mjs?v=seaBattle1';
import {NEUTRAL_STICK,readStick,movementIntent} from './stick-input.mjs?v=valley37';
import {sampleTitleDemo} from './title-demo.mjs?v=valley36';
import {partyStatusView,partyArtView,partyRecovery,partyRestView,innReliefPatches,bambooFlaskRecovery} from './party-exploration-menu.mjs?v=gearIdentity1';
import {loadSuspend,writeSuspend,loadRecord,writeRecord,canRecordAt,listSaveSlots} from './suspend.mjs?v=gearIdentity1';
import {openSaveSlots,directSlot,slotChoices,showSaveNotice,AUTO_SAVE_FAILURE} from './save-slot-ui.mjs?v=gearIdentity1';
import {hanagasuminoPose,hanagasuminoShot,hanagasuminoView} from './hanagasumino.mjs?v=fieldAudit1';
import {fieldNatureAction,fieldNatureMarker,NATURE_HINT} from './overland-nature.mjs?v=fieldAudit1';
import {lakesidePose,lakesideSceneryPose} from './lakeside-view.mjs?v=villageLife1';
import {loadForestCards} from './tree-cards.mjs?v=treeFacing1';
import {polishNature} from './nature-polish.mjs?v=waterSky1';
import {buildLakeside} from './lakeside-scene.mjs?v=enishiWarp1';
import {showLakeInnDetail} from './lake-inn-detail.mjs?v=fieldAudit1';
import {residentTalk} from './lake-residents.mjs?v=walkAssist1';
import {lakeClueBeat} from './lake-clues.mjs?v=lakeVoyage1';
import {HAMLET,STONE,OBSERVE,PIER_LOOK,MIZUCHI_LOOK,MIZUCHI_POOL,streamY,onPier,lakeAction,stepLake} from './lakeside.mjs?v=fieldAudit1';
import {buildOverland} from './overland-scene.mjs?v=fieldAudit1';
import {fieldTreeVolumeEnabled} from './field-tree-settings.mjs?v=treeUnity1';
import {OVERLAND_YAW,OVERLAND_START,LOCAL_START,travelAt,overlandWalkable,lookOverland,overlandBattleBasePose} from './overland.mjs?v=fieldAudit1';
import {buildNorthEastField} from './northeast-field-scene.mjs?v=fieldAudit1';
import {FIELD_SPAWN,FIELD_RETURN,FIELD_OVERLOOK,stepField,fieldWalkable,fieldInteraction} from './northeast-field.mjs?v=fieldAudit1';
import {TEA_TIMING,teaDialogueFrame} from './hizuki-tea-motion.mjs?v=oldRoadHint1';
import {sampleOpening,createOpeningLaunchGate} from './opening.mjs?v=walkAssist1';
import {mirrorTransfer} from './mirror-transfer.mjs?v=walkAssist1';
import {sluiceBeat,SLUICE} from './sluice.mjs?v=valley17';
import {nearestTalk,resolveValleyInteraction,valleyMarkers,planTeaApproach,teaApproachPoint} from './valley-interaction.mjs?v=fieldAudit1';
import {interactionFlags} from './valley-marker-visual.mjs?v=oldRoadHint1';
import {teaBeat,TEA,TRAIL_STONE,TEA_SEAT} from './valley-tea.mjs?v=oldRoadHint1';
import * as T from './assets/three.mjs';
import {build} from './scene.mjs?v=fieldAudit1';
import {loadSawaneFoliage} from './sawane-painted.mjs?v=rockPaint1';
import {makePaint3D} from './paint3d.mjs?v=cameraClear1';
import {relativeMotion,compassDir} from './view.mjs?v=walkAssist1';
import {makeInkPass} from './ink-pass.mjs?v=inkScale1';
import {renderPixelRatio} from './ink-style.mjs?v=inkScale1';
import {fixedPose,compass as initialYaw} from './fixed-view.mjs?v=walkAssist1';
import {loadMaterials} from './materials.mjs?v=naturalForest1';
import {loadRockPaint} from './rock-paint.mjs?v=rockPaint1';
import {surfaceHeight,terrainGrid,foundations} from './foundation.mjs?v=walkAssist1';
import {C2_FILES,selectMotion,sampleMotion} from './hizuki-motion.mjs?v=foot4';
import {loadValleyCast} from './valley-cast.mjs?v=contactGrade1';
import {createMusic,sceneMusic} from './bgm.mjs?v=enishiWarp1';
import {createEncounterIntro,encounterTiming} from './encounter-intro.mjs?v=flashonly1';
import {ambience} from './ambience.mjs?v=villageLife1';
import {createFieldCompass} from './field-compass.mjs?v=cameraClear1';
import {spawn,step} from './world.mjs?v=walkAssist1';
import {loadHizuki3D} from './hizuki-3d.mjs?v=firstAwakening1';
import {celSprite} from './character-cel.mjs?v=contactGrade1';
const $=id=>document.getElementById(id), screen=$('view'), game=$('game');
const updateFieldCompass=createFieldCompass($('field-compass'));
installFurigana(document);
bindControlsGuide(document);
const rubyButton=$('furigana');
function showRubySetting(){const on=furiganaEnabled();rubyButton.setAttribute('aria-pressed',String(on));setRubyText(rubyButton,on?'ルビ 表示':'ルビ 非表示');}
rubyButton.onclick=()=>{let storage=null;try{storage=window.localStorage;}catch{}setFuriganaEnabled(!furiganaEnabled(),storage);showRubySetting();};showRubySetting();
const encounterIntro=createEncounterIntro(game);
const leapBrush=createLeapBrush($('leap-brush'));
const beamTip=new T.Vector3(),walkAnchor=new T.Vector3();
let renderer;
try{const context=screen.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'}); if(context)renderer=new T.WebGLRenderer({canvas:screen,context});}catch{}
if(!renderer)renderer=makePaint3D(screen);game.dataset.renderer=renderer.isSoftware?'cpu3d':'webgl2';
const graphicsContext=bindGraphicsContext(screen);
const windPacer=createWorldFramePacer(renderer.isSoftware?null:renderer.getContext());
if(!renderer.isSoftware){renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;}
const {params:launchParams,qaEntry}=launchMode(location.search,document.documentElement.dataset.releaseMode);
// Both are purely visual, opt-in comparison flags. Ordinary gameplay does
// not allocate a second shadow target or run a diagnostics sampler.
const performanceEnabled=launchParams.get('perf')==='1';
const actorShadowEnabled=launchParams.get('actorShadow')==='1';
// The comparison can opt out in the QA document; the release always uses it.
const terrainShadowsEnabled=launchParams.get('terrainShadow')!=='0';
let actorShadowRequested=actorShadowEnabled;
const actorShadowTrial=actorShadowEnabled&&!renderer.isSoftware?createActorDirectionalShadow(localShadowProfile('field')):null;
if(actorShadowTrial)actorShadowTrial.shader={vertex:actorShadowVertexGLSL,assign:actorShadowVertexAssignGLSL,fragment:actorShadowFragmentGLSL};
const perfHUD=performanceEnabled?createPerformanceHUD({container:game,renderer,enabled:true,comparison:actorShadowTrial?{
 enabled:()=>actorShadowRequested,
 toggle(){actorShadowRequested=!actorShadowRequested;if(!actorShadowRequested)actorShadowTrial.release();delete game.dataset.perfMetrics;}
}:null}):null;
if(perfHUD&&renderer.info)renderer.info.autoReset=false;
perfHUD?.setVisible(false);

const graphicsProfile=launchParams.get('graphics')==='balanced'?'balanced':'standard';
let drawDpr=renderPixelRatio(devicePixelRatio??1,graphicsProfile);
renderer.setPixelRatio(drawDpr);renderer.outputColorSpace=T.SRGBColorSpace;const inkPass=renderer.isSoftware?null:makeInkPass(renderer);
const openingPick=true,openingStory=true;
const debugConfig=readDebugConfig(launchParams);
const exploreDebug=readExploreDebug(launchParams);
const enableRandomEncounters=randomEncountersEnabled(launchParams);
if(exploreDebug)game.dataset.exploreDebug='no-encounters';
if(launchParams.get('debug')==='1'&&!debugConfig)location.replace('./debug.html?v=woodworkVillage1');
if(debugConfig)game.dataset.debugBattle=debugConfig.enemy;
const boatPreview=launchParams.get('preview')==='boat';
const earthPreview=['earth','earth-cave','earth-cave-fork','earth-cave-spring','earth-cave-mine','earth-cave-guardian','earth-cave-empty','earth-bond','earth-healed','earth-field','earth-field-healed','earth-mine','earth-story','earth-repair','earth-kilns'].includes(launchParams.get('preview'))?launchParams.get('preview'):null;
const tenyoPreview=launchParams.get('preview')==='tenyo';
const previewStorageData=new Map(),previewStorage={getItem:k=>previewStorageData.get(k)??null,setItem:(k,v)=>previewStorageData.set(k,v)};
game.dataset.storyControls='field';
const atmosphere=true,elderVersion='astra';
// Approved regional landscaping, lake exteriors and close-ups are now the
// default. Keep all explicit trial modes and the previous garden baseline.
const natureMode=launchParams.get('nature')||'lake-exteriors';
const natureScenery=natureMode==='lakeshore',sawaneScenery=natureMode==='sawane';
const lakeExteriorsPreview=natureMode==='lake-exteriors';
const lakeJoineryPreview=natureMode==='lake-joinery'||lakeExteriorsPreview;
const lakeCarpentryPreview=natureMode==='lake-carpentry'||lakeJoineryPreview;
const regionalPreview=natureMode==='sawane-regions'||lakeCarpentryPreview;
const canopyMode=launchParams.get('trees');
const lakeCastParam=launchParams.get('lakeResidents');
const useLakeResidents=['previous','unfit','prior-face'].includes(lakeCastParam)?lakeCastParam:lakeCastParam!=='legacy';
const lakeInnDetail=showLakeInnDetail(natureMode,launchParams.get('lakeDetail'));
const wideLakeCamera=launchParams.get('lakeCamera')==='wide';
const readableCloseups=regionalPreview||launchParams.get('shots')==='clear';
const chooseCloseup=createSceneCloseups();
const cameraFacingTrees=canopyMode==='camera'||(regionalPreview&&canopyMode!=='fixed');
const sawaneGarden=natureMode==='sawane-garden'||regionalPreview;
const sawaneBunds=natureMode==='sawane-bunds'||sawaneGarden;
const sawaneFarm=natureMode==='sawane-farm'||sawaneBunds;
const sawaneGround=natureMode==='sawane-ground'||sawaneFarm;
const sawaneStyle=natureMode==='sawane-style'||sawaneGround;
const sawaneHarmony=natureMode==='sawane-harmony'||sawaneStyle;
const sawaneComposed=(natureMode==='sawane-composed'||sawaneHarmony)&&!renderer.isSoftware;
const sawanePaint=(natureMode==='sawane-painted'||sawaneComposed)&&!renderer.isSoftware;
const naturePreview=natureMode==='polish'||natureMode==='craft'||natureMode==='cards'||natureScenery;
const frameProbe=launchParams.get('qa')==='1'?[]:null;
const heroDefault='3d',keepLegacyEyes=false;
let initial3d=heroDefault==='3d'?loadHizuki3D(renderer.isSoftware,keepLegacyEyes).catch(()=>null):null;
const regionalWillow=regionalPreview&&!renderer.isSoftware?new T.TextureLoader()
 .loadAsync(new URL('./assets/willow-fronds.webp',import.meta.url).href).then(willowLeaves=>{
  willowLeaves.colorSpace=T.SRGBColorSpace;willowLeaves.anisotropy=2;return {willowLeaves};
 }).catch(()=>null):null;
const [elderGeometry,,forestCards,sawaneTexture,composedCrowns,uprightCedar,styleAtlas,willowCards]=await Promise.all([loadValleyCast(elderVersion),loadMaterials(),natureMode==='cards'||natureScenery?loadForestCards(natureScenery):null,sawanePaint?loadSawaneFoliage().catch(()=>null):null,sawaneComposed?loadComposedCrowns().catch(()=>null):null,sawaneComposed?loadComposedCrowns(true).catch(()=>null):null,sawaneStyle&&sawaneComposed?loadValleyTreeAtlas().catch(()=>null):null,regionalWillow,loadClayTextures(),loadRockPaint(),loadNaturalBedrockTexture()]).catch(e=>{
 $('status').textContent='ゲームデータを読み込めませんでした。再読み込みしてください。';throw e;
});
const cellSize=terrainGrid(renderer.isSoftware);
const variant='ink';let zone='valley',scene,stage;
const cam=new T.PerspectiveCamera(44,1,.09,160),scenes=new Map();
function sceneFor(area,style){
 const key=area+':'+style;
 if(!scenes.has(key)){
  const world=new T.Scene(),soft=renderer.isSoftware,ink=style==='ink';
  world.userData.actorEnvironment=area;
  world.userData.naturePolish=naturePreview;world.userData.natureCraft=natureMode==='craft'||natureMode==='cards'||natureScenery;world.userData.natureCards=forestCards;world.userData.natureScenery=natureScenery;
  world.userData.sawaneScenery=area==='valley'&&sawaneScenery;
  world.userData.sawanePainted=area==='valley'?sawaneTexture:null;
  world.userData.sawaneComposed=area==='valley'&&sawaneTexture?composedCrowns:null;
  world.userData.sawaneUprightCedar=world.userData.sawaneComposed?uprightCedar:null;
  world.userData.sawaneHarmony=Boolean(sawaneHarmony&&world.userData.sawaneComposed&&world.userData.sawaneUprightCedar);
  world.userData.sawaneStyle=world.userData.sawaneHarmony?styleAtlas:null;
  world.userData.sawaneGround=Boolean(sawaneGround&&world.userData.sawaneStyle);
  world.userData.sawaneFarm=Boolean(sawaneFarm&&world.userData.sawaneGround);
  world.userData.sawaneBunds=Boolean(sawaneBunds&&world.userData.sawaneFarm);
  world.userData.sawaneGarden=Boolean(sawaneGarden&&world.userData.sawaneBunds);
  world.userData.lakeResidentMode=area==='lake'&&useLakeResidents;
  world.userData.lakeCarpentry=lakeCarpentryPreview&&area==='lake';
  world.userData.lakeFrontEntry=world.userData.lakeCarpentry;
  world.userData.lakeJoinery=world.userData.lakeCarpentry&&lakeJoineryPreview;
  world.userData.lakeExteriors=world.userData.lakeCarpentry&&lakeExteriorsPreview;
  world.userData.lakeInnDetail=world.userData.lakeExteriors&&lakeInnDetail;
  world.userData.sawaneRegional=Boolean(regionalPreview&&area!=='valley'&&!soft);
  world.userData.regionalTreeVolume=world.userData.sawaneRegional&&fieldTreeVolumeEnabled(area,natureMode,canopyMode);
  if(world.userData.sawaneRegional){
   world.userData.regionalTreeAtlas=styleAtlas&&uprightCedar?{middle:styleAtlas,cedar:uprightCedar}:null;
   world.userData.regionalHerbAtlas=sawaneTexture?.herbs;
   world.userData.regionalBoughAtlas=sawaneTexture?.trees;
   if(area==='lake')world.userData.regionalWillowCards=willowCards;
  }
  const region=isEarthZone(area)?buildEarthScene(world,area,soft,ink):area==='tenyo'?buildTenyoSanctum(world,soft,ink,atmosphere):area==='island'?buildHanagasumino(world,soft,ink,atmosphere):area==='field'?buildNorthEastField(world,soft,ink,atmosphere):area==='world'?buildConnectedWind(world,soft,world.userData.regionalTreeAtlas,buildOverland(world,soft,ink,atmosphere,false,true)):forestLocalZone(area)?buildForestLocal(world,area,soft,world.userData.regionalTreeAtlas):area==='woodwork-village'?buildWoodworkVillage(world,soft,world.userData.regionalTreeAtlas):area==='east-port'?buildEastPort(world,soft,world.userData.regionalTreeAtlas):area==='bridge-village'?buildBridgeVillage(world,soft,world.userData.regionalTreeAtlas):area==='windfield'?buildWindField(world,soft,world.userData.regionalTreeAtlas,()=>sceneFor('world',style)):area==='lake'?buildLakeside(world,soft,ink,atmosphere,elderGeometry):build(world,soft,ink,elderGeometry,atmosphere,openingStory);
  region.moonShellGlints=mountMoonShellGlints(world,area,region.height);
  if(area==='valley'&&openingStory)region.updateRoadPuddle=addOldRoadPuddle(world,(x,z)=>surfaceHeight(x,z,cellSize));
  if(area!=='windfield'&&area!=='bridge-village'&&area!=='east-port'&&area!=='woodwork-village'&&!forestLocalZone(area))polishNature(world,area,soft);
  bindDaylightWater(world);
  if(cameraFacingTrees&&!soft)world.traverse(o=>{if(o.userData.canopyCameraFacing)o.userData.canopyCameraFacing.value=1;});
  if(area!=='windfield'&&area!=='bridge-village'&&area!=='east-port'&&area!=='woodwork-village'&&!forestLocalZone(area)&&world.userData.sawaneRegional)finishRegionalGround(world,area);
  region.forestAtmosphere=mountForestAtmosphere(world,area,region.height,{soft});
  region.localCastShadow=installLocalDirectionalShadows(world,area,soft,area==='field'?actorShadowTrial:null,{terrain:terrainShadowsEnabled});
  const foliage=[];
  world.traverse(o=>{if(o.userData.updateOccludingCanopy)foliage.push(o.userData.updateOccludingCanopy);});
  if(foliage.length)world.userData.regionalFoliageFocus=foliage;
  scenes.set(key,{scene:world,stage:region});
 }
 return scenes.get(key);
}
({scene,stage}=sceneFor(zone,variant));scene.userData.npcFacingManaged=true;
const gardenOpen=Boolean(scene.userData.sawaneGarden);
const playerPassage=createNpcPassage();
const hero={...spawn},eye=new T.Vector3(),look=new T.Vector3(), targetEye=new T.Vector3(), targetLook=new T.Vector3();
const spriteCanvas=document.createElement('canvas');spriteCanvas.width=96;spriteCanvas.height=144;
const brush=spriteCanvas.getContext('2d'), atlas=new T.CanvasTexture(spriteCanvas);atlas.colorSpace=T.SRGBColorSpace;
const actor=new T.Sprite(celSprite(atlas));actor.onBeforeRender=(_r,world)=>actor.material.userData.environmentGrade.value.fromArray(actorLightProfile(world.userData.actorEnvironment));actor.userData.inkForm=2;actor.center.set(.5,12/144);actor.scale.set(1.28,1.92,1);scene.add(actor);
const gardenFlag=gardenOpen?interactionFlags(cellSize,[['crop',0,0,0,'garden-crop']]):null;
const foothillLootMarkers=Object.entries(LOOT).filter(([,l])=>l.zone==='field'&&l.visible&&Number.isFinite(l.x)&&Number.isFinite(l.z));
const flags=interactionFlags(cellSize),fieldFlags=interactionFlags(cellSize,[
 ['coast',FIELD_OVERLOOK.x,0+.65,FIELD_OVERLOOK.z,'overlook'],
 ...foothillLootMarkers.map(([id,l])=>[id,l.x,0,l.z,id]),
 ]);
const placeFoothillFlags=()=>{for(const b of fieldFlags.root.children)b.position.y=stage.height(b.position.x,b.position.z)+(LOOT[b.name.slice('inspect-mark-'.length)]?.markerHeight??.65);};
if(zone==='field')placeFoothillFlags();
const lakeFlags=interactionFlags(cellSize,[
 ['flow',OBSERVE.x,0,OBSERVE.z,'upstream'],
 ['pier-boat',PIER_LOOK.x,0,PIER_LOOK.z,'pier-boat','boat-cross'],
 ['boat-return',FAR_LOOK.x,0,FAR_LOOK.z,'boat-return'],
 ['mizuchi-pool',MIZUCHI_LOOK.x,0,MIZUCHI_LOOK.z-.82,'mizuchi-pool'],
 ]);
const worldFlags=interactionFlags(cellSize,[
 ['wind-stone',NATURE_HINT.x,0,NATURE_HINT.z,'wind-stone'],
 ['earth-crack',EARTH_WORLD_CRACK.x,0,EARTH_WORLD_CRACK.z,'earth-crack'],
 ['wind-cape-chest',LOOT['wind-cape-chest'].x,0,LOOT['wind-cape-chest'].z,'wind-cape-chest'],
],3); // Readable at the closer broad-field camera, without enlarging the world props.
const windFlagEntries=[...WIND_MARKERS,{id:'shore-dock',x:0,z:0}];
const windFlags=interactionFlags(cellSize,windFlagEntries.map(q=>[q.id,q.x,0,q.z,q.id]),3);
const worldWindFlagPositions=windFlagEntries.map(toContinuousWorld);
const earthFlags=interactionFlags(cellSize,[
 ...EARTH_RESIDENTS.map(p=>[p.id,p.x,0,p.z,p.id]),['earth-crack',EARTH_CRACK_LOOK.x,0,EARTH_CRACK_LOOK.z,'earth-crack'],
 ['earth-guardian',GUARDIAN_LOOK.x,0,GUARDIAN_LOOK.z,'earth-guardian'],['clay-site',CLAY_SITE.x,0,CLAY_SITE.z,'clay-site'],['clay-worksite',CLAY_WORKSITE.x,0,CLAY_WORKSITE.z,'clay-worksite'],['clay-trace',CLAY_TRACE.x,0,CLAY_TRACE.z,'clay-trace'],...CLAY_CACHES.map(p=>[p.id,p.x,0,p.z,p.id])
]);
const islandFlags=interactionFlags(cellSize,Object.values(ISLAND_LANDMARKS).map(p=>[p.id,p.at.x,0,p.at.z,p.id]));
const shrineFlags=interactionFlags(cellSize,[['water-gate',0,2.18,SHRINE_GATES[0].z+.12,'tenyo-mirror'],['shirotae',SHIROTAE_POSITION.x,1.58,SHIROTAE_POSITION.z,'tenyo-shirotae'],['kyubi',KYUBI_POSITION.x,1.52,KYUBI_POSITION.z,'tenyo-kyubi']]);
scene.add(flags.root,fieldFlags.root,lakeFlags.root,worldFlags.root,windFlags.root,islandFlags.root,shrineFlags.root,earthFlags.root);
const shadow=makeContactShadow(.34,.22,renderer.isSoftware);scene.add(shadow);
const soundButtons=[$('sound'),$('title-sound')],sound=ambience(atmosphere,soundButtons);
const inputs=new Set();let touch=NEUTRAL_STICK,pid=null,phase=0,face=[Math.sin(initialYaw),-Math.cos(initialYaw)],opened=false,talk=null,prev=performance.now(),start=prev,first=true,arrived=false;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const opening=$('opening'), transfer=openingPick?mirrorTransfer():null;
if(transfer)scene.add(transfer.group);
let innerSail=null,innerVesselDock='wind',innerMooring=null;
let voyage=null,lakeCrossed=false,farStoneSeen=false,earthSeen=false,earthResolved=false,earthTrace=false,earthBell=false,earthBriefed=false,earthEmergence=null,earthAwake=false,earthCutaway=null,earthSceneFade=null,earthMovie=null,shirotaeFlags=0,windStoryFlags=0,shirotaeProgress=null,shrineRetreat=null,teaAction=null,islandShot=false,lookMill=false,lookMizuchi=false,mizuchiSeen=false,mizuchiSince=0,mizuchiResolved=false,bondSince=0,forestRitual=null,forestVision=null,forestVisionSince=0,forestBoundarySince=0,stoneSeen=false,lakeClues=0,connection=null;
let gateStory='unmet',gateCutUntil=0,thanked=false,teaState='ready';
const foothillPace=createFoothillPace(),overlandPace=createOverlandPace(),clayPace=createClayPace(),windPace=createOverlandPace(),seaPace=createFoothillPace(Math.random,25,42);let windWasSafe=false,seaQAUsed=false;
const campaignBattleTiming={...encounterTiming(addBattleBreathingRoom(jumpBattleTiming)),paper:{impact:1170,length:2000},spell:{impact:1660,length:2440},whiteGuard:{impact:1000*34/30,length:1000*67/30}};
const battleFloor=(x,z)=>zone==='valley'?surfaceHeight(x,z,cellSize):stage.height(x,z);
let windEntrance=null,forestAftermath=null,forestResume=false;
let battleLoading=false,battleSpacing=null,battleWarm=null,skirmish=null,foe=null,combatVitals=openingVitals(OPENING_HERO),handled=[],heart=0,money=0,equipment=equipmentEmpty(),lastInn,encounterDelay=0;
const combatPanel=$('dusk-skirmish'),commands=$('skirmish-commands');
let partyRig=null,partyPrevious=null;
const partyTrail=createPartyTrail(1.03);
const hasShirotae=()=>Boolean(shirotaeProgress&&(windStoryFlags&WIND_FLAGS.joined));
const windProgress=()=>({earthResolved,lakeCrossed,mizuchiResolved,shirotaeFlags,windFlags:windStoryFlags});
function partyHealthFull(){
 applyPartyPatches(partyRestView(activeFieldParty(),equipment,Infinity,Infinity));
}
function syncPartyRig(reset=true){
 stage?.setKyubiActive?.(kyubiAvailable(handled,hasShirotae()));
 if(!hasShirotae()){
  if(partyRig){partyRig.restoreNpc();partyRig=null;}
  stage?.setShirotaeActive?.(true);partyPrevious=null;return;
 }
 if(!partyRig){
  if(zone==='tenyo'&&stage.shirotae?.isReady())partyRig=stage.shirotae;
  else partyRig=mountShirotae(scene,battleFloor,renderer.isSoftware,{party:true});
 }
 partyRig.setPartyMode(true);stage?.setShirotaeActive?.(false);scene.add(partyRig.root);
 if(reset){
  partyRig.resetMotion?.();
  const behind={x:hero.x,z:hero.z};walkCombatGround(behind,-face[0],-face[1],1.03);
  partyTrail.reset(behind);partyTrail.push(hero);partyPrevious=null;
 }
}
function updatePartyRig(display,time,dt,boatFrame=null,fast=false){
 if(!hasShirotae()||!partyRig)return;
 const visible=cinema==='off'&&!earthCutaway&&windEntrance?.phase!=='children'&&(skirmish?skirmish.state.white:shirotaeProgress.hp)>0;
 let p,heading,speed=0,y;
 if(boatFrame?.passenger){
  p=boatFrame.passenger;y=p.y;heading=p.bearing;speed=p.moving?1.15:0;
  if(boatFrame.done){partyTrail.reset(p);partyTrail.push(hero);}
 }else if(skirmish){
  p=skirmish.whitePosition;
  if(!p)return;
  const state=skirmish.state,healing=state.mode==='spell'&&['whiteHeal','whitePurify'].includes(state.whiteArt)&&state.actionTarget==='hizuki';
  const target=healing?hero:{x:skirmish.fx,z:skirmish.fz};
  heading=Math.atan2(target.x-p.x,target.z-p.z);
 }else{
  if(!connection)partyTrail.push(hero);
  p=partyTrail.position(1)??hero;
  const dx=partyPrevious?p.x-partyPrevious.x:0,dz=partyPrevious?p.z-partyPrevious.z:0;
  speed=Math.hypot(dx,dz)/Math.max(.016,dt);
  heading=speed>.025?Math.atan2(dx,dz):partyRig.root.rotation.y;
 }
 const rideReset=Boolean(boatFrame||skirmish||battleLoading||connection||lakeRooms.active||talk||statusPanel.open||earthMovie||earthEmergence||earthSceneFade||windEntrance||cinema!=='off');
 const battle=skirmish?{mode:skirmish.state.mode,whiteArt:skirmish.state.whiteArt,elapsed:skirmish.t-skirmish.state.phaseAt}:null;
 partyRig.follow(p,y??battleFloor(p.x,p.z),heading,speed,time,visible,Boolean(boatFrame?.passenger?.seated),{fast:fast&&!rideReset,resetRide:rideReset,reduced:reduce,battle,heightAt:battleFloor});
 if(skirmish)partyRig.battleGesture(skirmish.state.mode,phaseLab(skirmish.state,skirmish.t),skirmish.state.enemyTarget,reduce);
 if(frameProbe){game.dataset.partyMotion=partyRig.motion();game.dataset.partyAction=JSON.stringify({mode:battle?.mode??null,elapsed:battle?.elapsed??0,whiteArt:battle?.whiteArt??null,target:skirmish?.state.actionTarget??null,heading,yaw:partyRig.root.rotation.y});}
 if(frameProbe)game.dataset.partyPose=JSON.stringify({x:p.x,z:p.z,y:y??battleFloor(p.x,p.z),boat:Boolean(boatFrame?.passenger),hand:partyRig.handWorldPosition(),ride:partyRig.rideStatus()});
 partyPrevious={x:p.x,z:p.z};
}

function showCombat(){
 const {event,state}=skirmish;
 const ready=state.mode==='ready',result=state.mode==='win'||state.mode==='lose';
 const hud=battleHudVisibility(state.mode);
 combatPanel.hidden=!hud.visible;
 combatPanel.toggleAttribute('data-result',!hud.vitals);
 const menu=skirmish.menu,call=battleCall(state,skirmish.t-state.phaseAt);
 skirmish.shownCall=call?.text??'';
 combatPanel.toggleAttribute('data-critical',state.mode==='attack'&&state.acted&&state.critical===true);
 if(call)combatPanel.dataset.call=call.side;
 else delete combatPanel.dataset.call;
 const spent={hp:state.hizuki,mp:state.mp,items:state.items};
 const rewardIds=state.enemies?battleRewardIds(state):event.enemy;
 const preview=state.mode==='win'?settleBattleGrowth(heart,rewardIds,'win',spent,equipmentHeartMultiplier(equipment)):null;
 const reward=preview?.reward;
 if(state.mode==='win')skirmish.promoted=Boolean(reward?.promotedTo);
 // Only the isolated QA document can force a random drop; production still
 // uses the real rates. A victory's result is rolled once and then settled.
 if(state.mode==='win'){
  skirmish.rareGear??=rollRareEquipment(rewardIds,'win',equipment,qaEntry&&debugConfig&&launchParams.get('rareDrop')==='1'?()=>0:Math.random,fortunateDropMultiplier(equipmentRareDropMultiplier(equipment,['hizuki',...(state.white>0?['shirotae']:[])]),hiddenFortune({level:state.setup.hero.level,gateStory,mizuchiResolved,earthResolved,windFlags:windStoryFlags,handled})));
  if(qaEntry&&frameProbe)game.dataset.rareGear=JSON.stringify(skirmish.rareGear);
 }
 const proceeds=preview?travelProceeds(money,rewardIds,'win').gain:0;
 const rescue=state.mode==='lose'?innCheckpoint(lastInn):null;
 const lost=state.mode==='lose'?settleDefeat(money,spent).lost:0;
 const defeatLine=state.mode==='lose'&&lost?'　'+lost+'両を失った。':'';
 const loot=[reward?.gain?'心 '+reward.gain:'',proceeds?proceeds+' 両':''].filter(Boolean).join('と');
 const companionReward=state.mode==='win'&&hasShirotae()?settleShirotaeGrowth({heart:shirotaeProgress.heart,hp:state.white,mp:state.whiteMP},rewardIds,'win',equipmentHeartMultiplier(equipment,'shirotae')):null;
 const rareLine=state.mode==='win'?(skirmish.rareGear??[]).map(id=>id==='tsukumoWaraji'?'　走り草鞋は笑ってうなずいた。これからは一緒に旅をしよう。九十九の草鞋を授かった。':'　'+GEAR_GOODS.find(g=>g.id===id).name+'を手に入れた。').join(''):'';
 const heartLine=(loot?'　'+loot+'を得た。':'')+(reward?.promotedTo?' 緋月は '+reward.promotedTo+' 段に昇段した。体力と技が全快した。':'')+(companionReward?.promotedTo?' 白妙は '+companionReward.promotedTo+' 段に昇段した。'+(shirotaeGrowth(shirotaeProgress.heart).level<WHITE_ARTS.whiteFire.rank&&companionReward.promotedTo>=WHITE_ARTS.whiteFire.rank?'火の術を会得した！':''):'');
 const member=state.picker==='white'?'白妙':'緋月';
 const line=$('skirmish-line'),message=ready?(['targets','enemyTargets'].includes(menu)?'対象を選ぶ':menu==='spells'?'術を選ぶ':menu==='specials'?'特技を選ぶ':menu==='items'?'道具を選ぶ':state.turn===0&&state.log===battleOpeningLog(state)?state.log:member+'のコマンド'):(call?.text??state.log)+heartLine+rareLine+defeatLine;
 const converted=state.enemies?.some(e=>e.hp>0)&&skirmish.slots.some(s=>s.redeemedAt!=null&&skirmish.t-s.redeemedAt<520);
 setRubyText(line,message+(converted&&!ready?'　改心した。':''));
 const heroStats=preview?.hero??state.setup.hero,vitals=preview?.vitals??spent;
 const p=state.setup.white;
 setRubyText($('skirmish-name'),p?'仲間':'緋月');
 const foeAilments=$('skirmish-foe-ailments');
 const effectText=(actor)=>result?[]:ailmentLabels(battleAilments(state,actor));
 const foeEffects=(state.enemies??[{hp:state.enemy}]).flatMap((e,i)=>{
  const labels=e.hp>0?effectText(i):[];
  return labels.length?[battleEnemyTargetName(state,i)+'：'+labels.join('・')]:[];
 });
 foeAilments.hidden=!foeEffects.length;setRubyText(foeAilments,foeEffects.join('　'));
 const appendBadges=(node,actor)=>{for(const label of effectText(actor)){const badge=document.createElement('span');badge.className='battle-ailment-badge';setRubyText(badge,label);node.append(badge);}};
 const vitalsNode=$('skirmish-vitals');vitalsNode.toggleAttribute('data-party',Boolean(p));
 if(p){
  const whiteStats=companionReward?shirotaeGrowth(companionReward.heart):p;
  const rows=[['緋月',battleVitalText(heroStats,vitals.hp,vitals.mp)],['白妙',battleVitalText(whiteStats,companionReward?.hp??state.white,companionReward?.mp??state.whiteMP)]];
  vitalsNode.replaceChildren(...rows.map(([name,value],i)=>{const row=document.createElement('span');row.className='party-battle-vitals';const text=document.createElement('span');setRubyText(text,name+' '+value);row.append(text);appendBadges(row,i===0?'hizuki':'white');return row;}));
 }else{const text=document.createElement('span');setRubyText(text,battleVitalText(heroStats,vitals.hp,vitals.mp));vitalsNode.replaceChildren(text);appendBadges(vitalsNode,'hizuki');}
 if(companionReward?.promotedTo)skirmish.promoted=true;
 for(const e of commands.querySelectorAll('button')){
  const base=e.dataset.originalMove??=e.dataset.move;
  const targets={targetHizuki:0,targetShirotae:1,targetBack:2};
  if(menu==='enemyTargets'){
   const i=targets[base];
   e.hidden=!ready||i===undefined;
   if(!e.hidden){
    e.dataset.move=i===2?'enemyTargetBack':'targetEnemy'+i;
    setRubyText(e,i===2?'戻る':battleEnemyTargetName(state,i));
    e.disabled=!partyCommandEnabled(state,e.dataset.move,skirmish.pendingAction);
   }
   continue;
  }
  if(e.dataset.move!==base){
   e.dataset.move=base;
   setRubyText(e,base==='targetHizuki'?'緋月':base==='targetShirotae'?'白妙':'戻る');
  }
  const move=e.dataset.move,group=commandGroup[move];
  const party=Boolean(state.setup.white),special=move.startsWith('target')||move==='chooseBack';
  if(special){
   e.hidden=!party||!ready||(move==='chooseBack'?menu!=='root'||!partyCommandEnabled(state,move):menu!=='targets');
  }else e.hidden=move==='close'?!result:!ready||move==='flee'&&state.boss||menu==='targets'||!(group===menu||group==='child'&&menu!=='root')||(party&&!partyCommandVisible(state,move))||(!party&&(['whitePurify','whiteLullaby','whiteFire'].includes(move)||((move==='specials'||Object.hasOwn(SWORD_ARTS,move))&&!state.setup.swordAwakened)));
  e.disabled=move==='close'?false:party?!partyCommandEnabled(state,move,skirmish.pendingAction):!commandEnabled(state,move);

  if(move==='close')setRubyText(e,debugConfig?'検査を終える':state.mode==='lose'?(rescue?rescue.name+'へ':'安全な場所に戻る'):(event.id===MIZUCHI_BOSS?'蛟に近づく':event.id===EARTH_BOSS?'番人に近づく':'探索に戻る'));
  if(move==='heal')setRubyText(e,state.picker==='white'?WHITE_ARTS.whiteHeal.name+'　技'+WHITE_ARTS.whiteHeal.cost:SPELL_NAME+'　技5');
  if(['flowerBlade','flowerStorm'].includes(move)){const a=HERO_ARTS[move];setRubyText(e,state.picker==='white'?'風の術　技4':a.name+(a.target==='all'?'（全体）':'')+'　技'+a.cost+(heroStats.level<a.rank?'（'+a.rank+'段）':''));}
  if(['whitePurify','whiteLullaby','whiteFire'].includes(move)){const a=WHITE_ARTS[move],rank=state.setup.white?.level??1;setRubyText(e,a.name+'　技'+a.cost+(rank<a.rank?'（'+a.rank+'段）':''));if(rank<a.rank)e.hidden=true;}
  if(Object.hasOwn(SWORD_ARTS,move))setRubyText(e,SWORD_ARTS[move].name+'　技'+SWORD_ARTS[move].cost);
  if(Object.hasOwn(ITEM_DEFS,move)){const n=countItem(state,state.picker==='white'?'shirotae':'hizuki',move);setRubyText(e,ITEM_DEFS[move].name+' ×'+n);if(n===0)e.hidden=true;}
 }
 commands.dataset.menu=menu;combatPanel.dataset.menu=menu;
 game.dataset.encounter=event.id;if(Number.isFinite(event.waterY))game.dataset.encounterWaterY=String(event.waterY);else delete game.dataset.encounterWaterY;game.dataset.encounterState=state.mode;if(frameProbe&&state.setup.white)game.dataset.partyBattle=JSON.stringify({picker:state.picker,hp:state.hizuki,mp:state.mp,white:state.white,whiteMP:state.whiteMP,turn:state.turn});resize();
 if(frameProbe){game.dataset.fuujinAttackMode=state.attackMode??'';game.dataset.encounterHP=String(state.enemy);}
 if(frameProbe)game.dataset.battleAilments=JSON.stringify({hizuki:battleAilments(state,'hizuki'),white:battleAilments(state,'white'),foes:(state.enemies??[{}]).map((_,i)=>battleAilments(state,i))});
 if(qaEntry&&frameProbe)game.dataset.tsukumoStrike=JSON.stringify({extra:state.extraAttack===true,phaseAt:state.phaseAt,acted:state.acted,enemy:state.activeEnemyIndex??0,hp:state.enemies?.map(e=>e.hp)??[state.enemy]});
 if(debugConfig)renderDebugStats(state);
}
function warmBattle(){
 if(!hero3d)return Promise.reject(Error('Missing 3D model'));
 if(!battleWarm)battleWarm=hero3d.prepareCombat().catch(err=>{battleWarm=null;throw err});
 return battleWarm;
}
function walkCombatGround(p,u,v,len){
 if(isEarthZone(zone))return walkEarth(zone,p,u,v,len,stage.obstacles,earthResolved);
 if(zone==='world')return walkContinuous(p,u,v,len,stage.obstacles,lakeCrossed,earthResolved,Boolean(windStoryFlags&WIND_FLAGS.bond));
 if(forestLocalZone(zone))return walkForestLocal(zone,p,u,v,len,stage.obstacles);
 if(zone==='woodwork-village')return walkWoodworkVillage(p,u,v,len,stage.obstacles,handled);
 if(zone==='east-port')return walkEastPort(p,u,v,len,stage.obstacles,null);
 if(zone==='bridge-village')return walkBridgeVillage(p,u,v,len,stage.obstacles,Boolean(windStoryFlags&4),null);
 if(zone==='windfield')return walkWind(p,u,v,len,stage.obstacles);
 if(zone==='field')return stepField(p,u,v,len,stage.obstacles);
 if(zone==='lake')return stepLake(p,u,v,len,stage.obstacles,mizuchiResolved);
 if(zone==='tenyo')return stepShrine(p,u,v,len,stage.obstacles,!hasShirotae());
 if(zone==='island')return stepIsland(p,u,v,len,stage.obstacles);
 return step(p,u,v,len,variant,stage.obstacles,stage.castPositions,gardenOpen);
}
function walkEncounterTo(target){
 if(Math.hypot(hero.x-target.x,hero.z-target.z)<.035)return Promise.resolve();
 return new Promise(resolve=>{battleSpacing={target,resolve};});
}
function stopEncounterWalk(){if(battleSpacing){const {resolve}=battleSpacing;battleSpacing=null;resolve();}}
function startCombat(event){
 if(graphicsContext.lost||skirmish||battleLoading)return;
 clear();battleLoading=true;game.dataset.encounterLoading='true';
 const before={x:hero.x,z:hero.z,face:[...face]};
 const target=event.minGap?encounterRetreat(hero,event.center??event,event.minGap,walkCombatGround):hero;
 const moved=Math.hypot(target.x-hero.x,target.z-hero.z)>.035;
 if(moved)event={...event,originalPosition:before};
 const directional=Boolean(debugConfig&&frameProbe&&launchParams.get('sprites')==='1');
 const requests=(event.enemies??[event]).map(e=>prepareBattleActor(e.enemy,directional));
 const spriteTask=Promise.all(requests);
 Promise.all([warmBattle(),spriteTask,moved?walkEncounterTo(target):Promise.resolve()]).then(([,sprite])=>beginLoadedCombat(event,sprite)).catch(error=>{
  for(const request of requests)request.then(bank=>bank?.release?.(),()=>{});
  stopEncounterWalk();
  if(event.id===EARTH_BOSS)earthAwake=false;
  console.warn(error);encounterDelay=performance.now()+3000;
  if(debugConfig){$('debug-launch-note').textContent='戦闘素材が読み込めませんでした。再戦してください。';$('debug-launch').hidden=false;$('debug-launch-button').disabled=false;}
  else dialog('緋月',['戦闘データを読み込めなかった。少し離れてから、もう一度近づいてください。']);
 }).finally(()=>{battleLoading=false;delete game.dataset.encounterLoading;});
}
function clearWindEntrance(){if(windEntrance){const w=windEntrance;w.props?.dispose();w.ritual?.dispose();scene?.remove(w.actor.root);w.actor.dispose();windEntrance=null;bondSince=0;delete game.dataset.tenguAftermath;delete game.dataset.windChildrenCount;}}
function startWindAftermath(event,retained=null){
 if(windEntrance)return;
 const actor=retained??createEncounterActor('tengu',null,renderer.isSoftware);
 const at={x:event.x,z:event.z},floor=battleFloor(at.x,at.z),points=windChildrenAt(zone),focus={x:(points[0].x+points[1].x)/2,z:(points[0].z+points[1].z)/2};
 actor.root.position.set(at.x,floor,at.z);actor.root.visible=true;actor.faceOpponent?.(hero);if(!retained)scene.add(actor.root);
 const props=mountWindBondScene(scene,points,stage.height,renderer.isSoftware),w={kind:'after',phase:'dialogue',event,actor,at,floor,points,focus,props,age:0,clock:0};
 windEntrance=w;game.dataset.windEntrance='reconcile';first=true;clear();
 const phaseTo=phase=>{if(windEntrance!==w)return;w.phase=phase;w.age=0;game.dataset.tenguAftermath=phase;};
 w.phaseTo=phaseTo;
 w.reconcile=()=>{if(windEntrance!==w)return;first=true;phaseTo('dialogue');props.children.visible=false;props.kite.root.visible=false;actor.root.visible=true;
  dialogue(WIND_TENGU_RECONCILE,()=>{if(windEntrance!==w)return;windStoryFlags=advanceWindChapter(windProgress(),'bond').flags;bondSince=0;w.ritual?.dispose();w.ritual=null;
   dialogue(WIND_INSTRUMENT_PAGES,()=>{phaseTo('depart');},true);},true);
 };
 w.showChildren=()=>{phaseTo('children-loading');props.loaded.then(()=>{
  if(windEntrance!==w)return;first=true;phaseTo('children');props.children.visible=true;game.dataset.windChildrenCount=String(props.count);actor.root.visible=false;
  dialogue(WIND_TENGU_CHILDREN,w.reconcile,true);
 });};
 phaseTo('dialogue');dialogue(WIND_TENGU_AFTER,()=>phaseTo('kite'),true);
}
function updateWindAftermath(w,dt){
 if(document.hidden)return;
 w.age+=dt;w.clock+=dt;
 const p=windTenguAftermathPose(w.at,w.phase,w.age,reduce);w.actor.root.position.set(p.x,w.floor,p.z);
 w.actor.update({time:w.clock,mode:p.mode,lift:p.lift,reveal:1,groundHeight:battleFloor});
 w.actor.root.visible=w.phase!=='children';
 if(w.phase==='depart'){
  w.actor.faceOpponent?.({x:p.x+(p.x-w.at.x),z:p.z+(p.z-w.at.z)});
  if(p.done){clearWindEntrance();delete game.dataset.windEntrance;encounterDelay=performance.now()+3200;clear();}return;
 }
 if(w.phase==='kite'||w.phase==='kite-dialogue'){
  const age=w.phase==='kite'?w.age:2.8;w.props.kite.root.visible=true;const mid={x:(w.at.x+hero.x)/2,z:(w.at.z+hero.z)/2};w.props.kite.update(windKitePose(mid,age),w.floor,w.clock);
  if(w.phase==='kite'&&w.age>=(reduce?.65:2.8)){w.phaseTo('kite-dialogue');dialogue(WIND_TENGU_CRANE,w.showChildren,true);}
 }else if(w.phase==='children'){
  w.props.kite.root.visible=true;const p=windKitePose(w.focus,w.clock,true);w.props.kite.update(p,stage.height(w.focus.x,w.focus.z),w.clock);w.props.updateString(p,stage.height(w.focus.x,w.focus.z));
 }else if(w.phase!=='children-loading'){w.props.kite.root.visible=false;}
 if(bondSince&&talk?.pages[talk.i]?.[2]==='flower-bond'){
  if(!w.ritual)w.ritual=mountFlowerBond(scene,w.floor,w.at);
  w.ritual.update((performance.now()-bondSince)/1000,hero,reduce);
 }
}
function startWindEntrance(event){
 if(windEntrance||talk||skirmish||battleLoading)return;
 clear();const actor=createEncounterActor('tengu',null,renderer.isSoftware);
 actor.root.position.set(event.x,battleFloor(event.x,event.z),event.z);actor.faceOpponent?.(hero);
 scene.add(actor.root);face=[(event.x-hero.x)/(Math.hypot(event.x-hero.x,event.z-hero.z)||1),(event.z-hero.z)/(Math.hypot(event.x-hero.x,event.z-hero.z)||1)];
 windEntrance={event,actor,age:0,spoke:false};
 game.dataset.windEntrance='appearing';
}
function updateWindEntrance(dt){
 if(!windEntrance)return;const w=windEntrance;if(w.kind==='after'){updateWindAftermath(w,dt);return;}w.age+=dt;const p=Math.min(1,w.age/(reduce?.3:1.15));
 w.actor.update({time:w.age,mode:'idle',lift:reduce?0:3.4*(1-p)**2,reveal:1,groundHeight:battleFloor});
 if(p>=1&&!w.spoke){w.spoke=true;game.dataset.windEntrance='dialogue';dialogue(WIND_TENGU_BEFORE,()=>{const event=w.event;clearWindEntrance();delete game.dataset.windEntrance;startCombat(event);},true);}
}
function beginLoadedCombat(event,[sprite,second]){
 clear();
 const sea=event.sea&&innerSail?seaBattleAnchors(innerSail,event.side,0,event.enemy):null;
 if(sea)Object.assign(hero,toContinuousWorld(sea.hero));
 const enemy=ENEMIES[event.enemy];
 const dx=event.x-hero.x,dz=event.z-hero.z,d=Math.hypot(dx,dz)||1;
 const fx=d>.55?event.x:hero.x+face[0]*.82,fz=d>.55?event.z:hero.z+face[1]*.82;
 const boss=event.id===MIZUCHI_BOSS,stoneBoss=event.id===EARTH_BOSS,windBoss=event.id===WIND_TENGU,y=boss?streamY(MIZUCHI_POOL.x):stoneBoss?battleFloor(GUARDIAN_AT.x,GUARDIAN_AT.z):Number.isFinite(event.waterY)?event.waterY:battleFloor(fx,fz),gap=Math.hypot(fx-hero.x,fz-hero.z);
 if(frameProbe)game.dataset.encounterGap=gap.toFixed(3);
 foe=createEncounterActor(event.enemy,sprite,renderer.isSoftware);
 foe.root.position.set(boss?MIZUCHI_POOL.x:fx,y,boss?MIZUCHI_POOL.z:fz);foe.root.visible=false;
 if(stoneBoss){foe.root.position.set(GUARDIAN_AT.x,y,GUARDIAN_AT.z);foe.root.rotation.y=Math.atan2(hero.x-GUARDIAN_AT.x,hero.z-GUARDIAN_AT.z);}
 if(boss){const yaw=Math.atan2(hero.x-MIZUCHI_POOL.x,hero.z-MIZUCHI_POOL.z);
  foe.root.rotation.y=yaw;foe.root.position.set(MIZUCHI_POOL.x-Math.cos(yaw)*.39,y-.08,MIZUCHI_POOL.z+Math.sin(yaw)*.39);
 }
 if(windBoss||event.enemy==='forestWrath')foe.faceOpponent?.(hero);
 const foeFraming=foe.framingBounds?(()=>{
  const {min,max}=foe.framingBounds.clone().expandByScalar(.18),yaw=foe.root.rotation.y;
  return [min.x,max.x].flatMap(x=>[min.y,max.y].flatMap(y=>[min.z,max.z].map(z=>[foe.root.position.x+x*Math.cos(yaw)+z*Math.sin(yaw),foe.root.position.y+y,foe.root.position.z-x*Math.sin(yaw)+z*Math.cos(yaw)])));
 })():enemySpriteFrame(event.enemy,{x:fx,y,z:fz});
 foe.faceOpponent?.(hero);
 scene.add(foe.root);
 const beforeFace=event.originalPosition?.face??face;
 const clock=createBattleClock(mode=>mode==='cinematicPause'?0:1,180);clock(performance.now(),'field');
 const equipped=equippedHero(heart,equipment);
 const fortuneFor=level=>hiddenFortune({level,gateStory,mizuchiResolved,earthResolved,windFlags:windStoryFlags,handled});
 const rolls=debugConfig?debugBattleRolls(debugConfig,equipped,enemy):{rollCritical:attacker=>rollBattleCritical(Math.random,fortunateCriticalChance(attacker?.criticalChance,fortuneFor(attacker?.level))),rollEvasion:rollBattleEvasion};
 if(qaEntry&&debugConfig&&launchParams.get('tsukumo')==='1')rolls.rollExtraAttack=()=>0;
 if(qaEntry&&debugConfig&&launchParams.get('statusQA')==='1'){rolls.rollAilment=()=>0;rolls.rollEnemyAction=()=>1;}
 const companion=hasShirotae()?{white:equippedActor(shirotaeGrowth(shirotaeProgress.heart),equipment,'shirotae'),whiteVitals:{hp:shirotaeProgress.hp,mp:shirotaeProgress.mp}}:{};
 const state=dispatchLab(startLab(),{type:'encounter',atPosition:true,setup:{hero:equipped,enemy,sea:Boolean(sea),fuujin:fuujinLearned(handled),swordAwakened:handled.includes(FOREST_CONTRACT_FLAG),...(event.enemies?{enemies:event.enemies.map(({enemy:id})=>({id,enemy:ENEMIES[id]}))}:{}),vitals:combatVitals,timing:campaignBattleTiming,...companion,...rolls}},0);
 function placement(actor,kind,fx,fz,foeY,foeFraming,waterY){
 const gap=Math.hypot(fx-hero.x,fz-hero.z),y=foeY;
 const face=[(fx-hero.x)/(gap||1),(fz-hero.z)/(gap||1)];
 let clearAdvance=0;
 for(let n=0;n<(stoneBoss||windBoss?90:gap>3.7?62:46);n++){
  const p={x:hero.x+face[0]*clearAdvance,z:hero.z+face[1]*clearAdvance},expected={x:p.x+face[0]*.05,z:p.z+face[1]*.05};
  walkCombatGround(p,...face,.05);
  if(Math.hypot(p.x-expected.x,p.z-expected.z)>.002)break;
  clearAdvance+=.05;
 }
 let clearRecoil=0;
 for(let n=1;!boss&&!stoneBoss&&!windBoss&&!Number.isFinite(waterY)&&n<=15;n++){
  const dist=n*.04,x=fx+face[0]*dist,z=fz+face[1]*dist;
  const floor=battleFloor(x,z);
  if(zone==='world'&&(worldUsesWindEncounters({x,z},Boolean(windStoryFlags&WIND_FLAGS.bond))?windEncounterSafe(toWindAtlas({x,z})):isOverlandEncounterSafe({x,z},earthResolved,Boolean(windStoryFlags&WIND_FLAGS.bond))))break;
  if(zone==='windfield'&&windEncounterSafe({x,z}))break;
  const walkable=zone==='windfield'?windWalkable:zone==='world'?(X,Z,r)=>continuousWalkable(X,Z,r,lakeCrossed,earthResolved,Boolean(windStoryFlags&WIND_FLAGS.bond)):zone==='field'?fieldWalkable:zone==='clay'?(X,Z,r)=>earthWalkable('clay',X,Z,r):forestLocalZone(zone)?(X,Z,r)=>forestLocalWalkable(zone,X,Z,r):null;
  if(!Number.isFinite(floor)||Math.abs(floor-y)>.27||stage.obstacles.blocks(fx,fz,x,z,.14))break;
  if(walkable&&!clearEncounterFootprint({x,z},{height:battleFloor,walkable,obstacles:stage.obstacles,spawnObstacles:stage.spawnObstacles,radius:encounterRadius(kind),slope:.30}))break;
  clearRecoil=dist;
 }
 return {actor,kind,fx,fz,foeY,foeFraming,gap,face,clearAdvance,clearRecoil,waterY};
 }
 const slots=[sea?{actor:foe,kind:event.enemy,fx,fz,foeY:y,foeFraming,gap,face:[(fx-hero.x)/(gap||1),(fz-hero.z)/(gap||1)],clearAdvance:0,clearRecoil:0,waterY:event.waterY}:placement(foe,event.enemy,fx,fz,y,foeFraming,event.waterY)];
 if(event.enemies){
  const {enemy:kind,x,z}=event.enemies[1],y=battleFloor(x,z);
  const actor=createEncounterActor(kind,second,renderer.isSoftware);
  actor.root.position.set(x,y,z);actor.root.visible=false;actor.faceOpponent?.(hero);
  scene.add(actor.root);
  slots.push(placement(actor,kind,x,z,y,enemySpriteFrame(kind,{x,y,z})));
 }
 face=slots[0].face;
 let whitePosition=sea?toContinuousWorld(sea.white):null;
 if(hasShirotae()&&!sea){
  // Score safe footprints against the already-authored wide battle shot,
  // not a new camera. A left/right assumption hid White in portrait mode.
  const cameraBase={eye:cam.position.toArray(),focus:look.toArray(),fov:playLens()};
  const ground=battleFloor(hero.x,hero.z),blocked=(x,z)=>zone==='clay'&&battleFloor(x,z)>ground+1.1||stage.obstacles.blocks(x,z,x,z,.06)||stage.architectureBounds?.some(b=>x>=b.min.x-.12&&x<=b.max.x+.12&&z>=b.min.z-.12&&z<=b.max.z+.12);
  const viewScores=slots.map(slot=>{
   const shot=fieldCombatShot({base:cameraBase,hero:{...hero,y:ground},foe:{x:slot.fx,y:slot.foeY,z:slot.fz},mode:'paper',progress:.5,aspect:cam.aspect,height:battleFloor,reduced:reduce,blocked,foeFraming:slot.foeFraming,billboardFit:Boolean(slot.foeFraming&&!boss&&!stoneBoss&&!windBoss)});
   return companionViewScore(shot,cam.aspect,hero,battleFloor,{x:slot.fx,z:slot.fz,visualHeight:stoneBoss?2.5:windBoss?2.4:boss?1.5:enemySpriteSpec(slot.kind).height});
  });
  whitePosition=chooseCompanionBattlePosition({hero,face,walk:walkCombatGround,height:battleFloor,foes:slots.map(s=>({x:s.fx,z:s.fz})),score:q=>Math.max(...viewScores.map(f=>f(q)))});
  if(!whitePosition)whitePosition=partyTrail.position(1)??{x:hero.x,z:hero.z};
 }
 skirmish={event,state,clock,boss,stoneBoss,windBoss,slots,...slots[0],t:0,menu:'root',cut:'wide',beforeFace,whitePosition};
 encounterIntro.start();encounterIntro.update(0,reduce);
 combatPanel.hidden=false;showCombat();
}
function resolveCombat(result,now){
 const redeemed=result.outcome==='win'&&skirmish.event.id===MIZUCHI_BOSS,earthRedeemed=result.outcome==='win'&&skirmish.event.id===EARTH_BOSS,windRedeemed=result.outcome==='win'&&skirmish.event.id===WIND_TENGU,forestRedeemed=result.outcome==='win'&&skirmish.event.id===FOREST_ANGER_FLAG,originalPosition=skirmish.event.originalPosition;
 const grown=settleBattleGrowth(heart,result.enemyIds??skirmish.event.enemy,result.outcome,{
  hp:result.hp,mp:result.mp,items:result.items??combatVitals.items,inventory:result.inventory??combatVitals.inventory
 },equipmentHeartMultiplier(equipment));
 heart=grown.reward.total;
 combatVitals=grown.vitals;
 if(hasShirotae()&&result.white){
  const next=settleShirotaeGrowth({heart:shirotaeProgress.heart,hp:result.white.hp,mp:result.white.mp},result.enemyIds??skirmish.event.enemy,result.outcome,equipmentHeartMultiplier(equipment,'shirotae'));
  shirotaeProgress={heart:next.heart,hp:next.hp,mp:next.mp};
 }
 money=travelProceeds(money,result.enemyIds??skirmish.event.enemy,result.outcome).money;
 equipment=settleRareEquipment(equipment,skirmish.rareGear,result.outcome);
 if(qaEntry&&frameProbe)game.dataset.rareGearSettled=JSON.stringify(Object.fromEntries((skirmish.rareGear??[]).filter(id=>equipment.bag[id]).map(id=>[id,equipment.bag[id]])));
 if(forestRedeemed){handled=advanceForestChapter(handled,'anger-victory');stage.setHandled?.(handled);}
 else if(result.outcome==='win'&&!skirmish.event.repeatable)handled=[...new Set([...handled,skirmish.event.id])];
 encounterIntro.stop();
 encounterDelay=now+5200;
 const retain=windTenguSurvivesVictory(skirmish.event.id,result.outcome,debugConfig)?foe:null,windAt=retain?{...skirmish.event,x:skirmish.fx,z:skirmish.fz}:null;
 for(const {actor} of skirmish.slots){if(actor===retain)continue;scene.remove(actor.root);actor.dispose();}
 delete game.dataset.enemyActors;hero3d.endBattle();face=skirmish.beforeFace;foe=null;skirmish=null;combatPanel.hidden=true;
 actor.visible=!use3D;if(hero3d)hero3d.root.visible=use3D;shadow.visible=true;
 delete game.dataset.encounter;delete game.dataset.encounterWaterY;delete game.dataset.encounterState;delete game.dataset.battleMotion;delete game.dataset.battleClip;delete game.dataset.battleShot;resize();clear();
 if(debugConfig){showDebugRestart();return;}
 if(result.outcome==='lose')returnAfterDefeat();
 else if(earthRedeemed){
  earthAwake=true;dialogue(EARTH_AFTER_BATTLE_PAGES,beginEarthCutaway,true);
 }else if(windRedeemed){
  windStoryFlags=advanceWindChapter(windProgress(),'win').flags;startWindAftermath(windAt,retain);
 }else if(forestRedeemed){
  beginForestAftermath();dialogue(FOREST_AFTER_VICTORY_PAGES,null,true);
 }else if(redeemed){
  const ceremony=()=>{
   lookMizuchi=true;face=[...originalPosition?.face??face];
   dialogue(bondPages(),()=>{
    mizuchiResolved=true;game.dataset.mizuchiResolved='true';
    bondSince=0;
    dialogue(WATER_INSTRUMENT_PAGES,null,true);
   },true);
  };
  if(originalPosition){battleLoading=true;void walkEncounterTo(originalPosition).then(()=>{battleLoading=false;ceremony();});}
  else ceremony();
 }
}
function returnAfterDefeat(){
 earthEmergence=null;earthAwake=false;
 const recovery=settleRescueParty(activeFieldParty()),settled=settleDefeat(money,combatVitals);
 money=settled.money;combatVitals=settled.vitals;applyPartyPatches(recovery.patches);
 const inn=innCheckpoint(lastInn);
 const destination=inn??{...roomExteriorPoint('valley','sawane-home'),zone:'valley',face:[0,-1]};
 if(windStoryFlags&WIND_FLAGS.bond){const region=destination.zone==='world'?innerSeaTerrain(toWindAtlas(destination)).region:destination.zone==='woodwork-village'?'forest':'wind',recovered=innerRescueDock(innerVesselDock,innerMooring,region,innerSeaTerrain);innerVesselDock=recovered.dock;innerMooring=recovered.mooring;}
 innerSail=null;voyage=null;zone=destination.zone;hero.x=destination.x;hero.z=destination.z;face=[...destination.face];
 loadRegion();
 let saveNotice='';
 if(!writeSuspend(browserStorage(),checkpointState(inn?{rescueLoss:settled.lost,rescueBy:recovery.rescueBy}:{}),gardenOpen,activeSaveSlot))saveNotice=AUTO_SAVE_FAILURE;
 if(inn){wakeAtInn(inn,settled.lost,recovery.rescueBy,saveNotice);return;}
 if(saveNotice)showSaveNotice(document,saveNotice);
 showAreaArrival();
 dialog('緋月',[recovery.rescueBy==='companion'?'……仲間が沢音の家まで運んでくれたんだ。':'……通りすがりの旅人が沢音の家まで運んでくれたようだ。',settled.lost+'両を失った。体力が1で復活した。']);
}
function wakeAtInn(inn,rescueLoss,rescueBy='traveller',saveNotice=''){
 if(lakeRooms.open(inn.room,{zone:inn.zone,rescueLoss,rescueBy,saveNotice,label:inn.name,travellerDeparted:lakeCrossed})){arrivalCaption.hide();game.dataset.lakeRoom=inn.room;}
}
function advanceCombat(event,now){
 if(graphicsContext.lost)return;
 if(!skirmish)return;
 const {clock,state}=skirmish;
 skirmish.t=clock(now,document.hidden?'cinematicPause':state.mode);
 if(event.type==='tick'){
  const cue=battleImpactCue(state,campaignBattleTiming),age=skirmish.t-state.phaseAt;
  const key=state.mode+':'+state.phaseAt+':'+state.turn;
  if(cue&&age>=cue.start&&skirmish.impactSoundKey!==key){
   skirmish.impactSoundKey=key;music.playBattleSE(cue.id);
  }
 }
 const next=dispatchLab(state,event,skirmish.t);
 if(state.mode==='enter'){
  if(next.mode==='enter')encounterIntro.update(skirmish.t-state.phaseAt,reduce);
  else encounterIntro.stop();
 }
 if(next.fieldResult){resolveCombat(next.fieldResult,now);return;}
 if(next!==state){
  if(next.mode!=='attack'||next.phaseAt!==state.phaseAt)delete skirmish.criticalAt;
  else if(next.critical&&next.acted&&!state.acted&&!next.dodged){
   skirmish.criticalAt=skirmish.t;
  }
  if(next.mode!=='ready'||next.picker!==state.picker){skirmish.menu='root';skirmish.pendingAction=null;}
  if(next.enemies){
   const slot=skirmish.slots[next.activeEnemyIndex];
   if(slot.actor!==foe){Object.assign(skirmish,slot);foe=slot.actor;face=slot.face;}
   next.enemies.forEach((e,i)=>{if(e.hp<=0)skirmish.slots[i].redeemedAt??=skirmish.t;});
  }
  skirmish.state=next;showCombat();
 }else if(next.mode==='enemy'&&!next.acted&&battleCall(next,skirmish.t-next.phaseAt)?.text!==skirmish.shownCall){
  showCombat();
 }
}
commands.addEventListener('click',e=>{
 const move=e.target.closest('button')?.dataset.move;
 if(graphicsContext.lost||!skirmish||!move)return;
 if(move==='close'){
  if(skirmish.t-skirmish.state.phaseAt>=(skirmish.state.mode==='win'?1690:1550))advanceCombat({type:'leave'},performance.now());
  return;
 }
 const choice=(skirmish.state.setup.white||skirmish.state.enemies)?partyCommandChoice(skirmish.state,skirmish.menu,move,skirmish.pendingAction):commandChoice(skirmish.menu,move,skirmish.state);
 if(choice?.menu){skirmish.menu=choice.menu;skirmish.pendingAction=choice.value??null;showCombat();}
 if(choice?.event)advanceCombat(choice.event,performance.now());
});

const nearby=(p,r)=>Math.hypot(hero.x-p.x,hero.z-p.z)<r;
const nearbyLineClear=(p,q)=>unobstructedInteraction(p,q,stage.obstacles);
const tenyoAction=()=>{const target=shrineAction(hero,face,!hasShirotae(),stage.kyubiPresent?.()===true,nearbyLineClear);return target?.id==='tenyo-shirotae'&&!stage.shirotae?.isReady()?null:target;};
let teaRouteCache=null;
const teaPlan=p=>planTeaApproach(p,{cast:stage.castPositions,obstacles:stage.obstacles,garden:gardenOpen,variant});
function cachedTeaPlan(p){
 const cached=teaRouteCache;
 if(cached?.stage===stage&&cached.x===p.x&&cached.z===p.z)return cached.route;
 const route=teaPlan(p);teaRouteCache={stage,x:p.x,z:p.z,route};return route;
}
// A dock marker becomes a boarding action only when the actual vessel is
// moored there and the same short dry approach is valid. For the world we
// convert once into atlas metres; no change to hull or shore navigation.
const innerTerrain=innerSeaTerrain;
const innerPartySize=()=>activeFieldParty().length;
const boardApproach=port=>{
 if(!['world','windfield'].includes(zone)||!(windStoryFlags&WIND_FLAGS.bond)||!port||innerVesselDock!==port.id||!canBoardVessel(VESSELS.inner,innerPartySize()))return false;
 const at=zone==='world'?toWindAtlas(hero):hero;
 return innerPortBoardable(port,at,q=>{
  if(!innerSeaFootWalkable(q))return false;
  const point=zone==='world'?toContinuousWorld(q):q;
  return !stage.obstacles?.blocks(hero.x,hero.z,point.x,point.z,.12);
 })&&innerHullClear(port.berth,innerTerrain,innerPartySize());
};
const dockAllowed=q=>!(windStoryFlags&WIND_FLAGS.bond)||!['wind-dock','forest-dock'].includes(q.id);
const continuousWindAction=(p,f)=>{const q=windAction(toWindAtlas(p),f,'windfield',handled,(a,b)=>nearbyLineClear(toContinuousWorld(a),toContinuousWorld(b)),dockAllowed);return q?toContinuousWorld(q):null;};
const primaryActionTarget=()=>zone==='tenyo'?tenyoAction():zone==='island'?islandAction(hero,face,nearbyLineClear):(isEarthZone(zone)?earthAction(zone,hero,earthResolved,face,handled,nearbyLineClear):zone==='lake'?lakeAction(hero,useLakeResidents,stage.residentPositions,mizuchiResolved,face,nearbyLineClear):(zone==='bridge-village'||zone==='east-port'||zone==='woodwork-village'||forestLocalZone(zone))?windAction(hero,face,zone,handled,nearbyLineClear,undefined,stage.residentPositions):zone==='windfield'?windAction(hero,face,'windfield',handled,nearbyLineClear,dockAllowed):zone==='world'?(inWindRegion(hero)?continuousWindAction(hero,face):((lakeCrossed?earthAction(zone,hero,earthResolved,face,handled,nearbyLineClear):null)??fieldNatureAction(hero,face,nearbyLineClear))):zone==='field'?fieldInteraction(hero,face,nearbyLineClear):
 resolveValleyInteraction(hero,{cast:stage.castPositions,story:openingStory,state:gateStory,tea:teaState,garden:gardenOpen,face,teaPath:cachedTeaPlan,clear:nearbyLineClear}));
let innerArrivalKey='',innerArrivalResult=null;
const innerArrival=()=>{if(!innerSail)return null;const key=[innerSail.x,innerSail.z,innerSail.yaw,innerPartySize()].join(':');if(key!==innerArrivalKey){innerArrivalKey=key;innerArrivalResult=innerPortAt(innerSail,innerTerrain,innerPartySize())??innerShoreAt(innerSail,innerTerrain,innerSeaFootWalkable,innerPartySize());}return innerArrivalResult;};
const innerMarker=port=>port?.id==='shore'?'shore-dock':port?.id==='wind'?'wind-dock':'forest-dock';
const mooredPort=()=>innerVesselDock==='shore'?innerMooring:INNER_PORTS[innerVesselDock];
let boardMemo=null;
const boardTarget=()=>{
 const port=mooredPort(),key=[zone,hero.x,hero.z,windStoryFlags,innerPartySize(),innerSail?1:0,port?.id,port?.board?.x,port?.board?.z].join(':');
 if(boardMemo?.key===key&&boardMemo.stage===stage)return boardMemo.target;
 const target=!innerSail&&boardApproach(port)?{id:innerMarker(port),label:'乗船'}:null;
 boardMemo={key,stage,target};return target;
};
// Keep discovery/loot exact; if a collectible and boarding prompt overlap,
// the precisely selected collectible takes precedence rather than being lost.
const actionTarget=()=>innerSail?(innerArrival()?{id:innerMarker(innerArrival())}:null):(fieldLootTarget(zone,hero,face,handled)??boardTarget()??primaryActionTarget());
function innerVisualFrame(time=0){
 const f=innerBoatFrame(innerSail,time);return {...f,hero:toContinuousWorld(f.hero),passenger:toContinuousWorld(f.passenger)};
}
function completeInnerPortTravel(trip,change){
 const route={map:trip.map,position:trip.map==='world'?toContinuousWorld(trip.position):trip.position,forward:trip.forward,beforeLoad:change};
 if(trip.sceneChange)return Boolean(travelOldRoad(route));
 // Same-world shore/deck transfer is not a map change. Keep chunks, the
 // camera and the crew intact, updating the actual boarding pose only.
 change();Object.assign(hero,route.position);face=[...route.forward];syncPartyRig();
 stage.setInnerVessel?.(innerSail,innerVesselDock,Boolean(windStoryFlags&WIND_FLAGS.bond),innerMooring);
 clear();showAreaArrival();return true;
}
function beginInnerSail(port){
 if(!(windStoryFlags&WIND_FLAGS.bond)||innerVesselDock!==port.id||!boardApproach(port)||!canBoardVessel(VESSELS.inner,innerPartySize())||!innerHullClear(port.berth,innerTerrain,innerPartySize()))return false;
 seaPace.reset();const trip=innerPortTravel(zone,'board',port);
 return completeInnerPortTravel(trip,()=>{innerSail={...port.berth};});
}
function landInnerSail(port){
 if(!innerArrival()||innerArrival().id!==port.id)return false;
 const trip=innerPortTravel(zone,'land',port);
 return completeInnerPortTravel(trip,()=>{innerSail=null;innerVesselDock=port.id;innerMooring=port.id==='shore'?port:null;});
}
function obtainLoot(id){const r=claimLoot(id,handled,combatVitals,equipment,money);handled=r.handled;combatVitals=r.vitals;equipment=r.equipment;money=r.money;stage.setHandled?.(handled);stage.moonShellGlints?.setHandled(handled);return r.notice;}
const routeFade=$('route-fade'),arrivalCaption=createArrivalCaption($('route-label'));
let lastAreaCaption=null;
function showAreaArrival(){
 const name=innerSail?'内海':areaCaptionName(zone,hero).replace('北東の大陸','西の大地');
 lastAreaCaption=name;screen.setAttribute('aria-label',name+'の3Dマップ');arrivalCaption.show(name);
}
function loadRegion(recoverSavedPosition=false){
 handled=enishiVisit(handled,zone);
 if(zone!=='forest-sanctum'){forestAftermath=null;forestResume=false;}
 clearWindEntrance();delete game.dataset.windEntrance;
 windPacer.reset();
 arrivalCaption.hide();lastAreaCaption=null;
 shrineRetreat=null;
 if(zone==='field')foothillPace.reset();
 if(zone==='world'){overlandPace.reset();windPace.reset();windWasSafe=false;}
 if(zone==='windfield'){windPace.reset();windWasSafe=false;}
 if(zone==='clay')clayPace.reset();if(forestLocalZone(zone))windPace.reset();
 const previousScene=scene,previousStage=stage;
 if(zone==='bridge-village'||zone==='east-port'||zone==='woodwork-village'||forestLocalZone(zone)||previousStage?.windVillage)previousStage?.releaseWindChunks?.();
 ({scene,stage}=sceneFor(zone,variant));scene.userData.npcFacingManaged=true;
 if(previousScene!==scene){releaseLocalDirectionalShadow(previousScene);if(previousScene?.userData?.actorEnvironment==='field')actorShadowTrial?.release();}
 scene.add(actor,shadow,flags.root,fieldFlags.root,lakeFlags.root,worldFlags.root,windFlags.root,islandFlags.root,shrineFlags.root,earthFlags.root);
 stage.setResolved?.(earthResolved);stage.setHandled?.(handled);stage.forestAtmosphere?.setHandled(handled,true);stage.setWindPermit?.(Boolean(windStoryFlags&4));stage.setInnerVessel?.(innerSail,innerVesselDock,Boolean(windStoryFlags&WIND_FLAGS.bond),innerMooring);
 if(recoverSavedPosition&&(zone==='clay'||zone==='earth'))Object.assign(hero,earthResumePosition(zone,hero,stage.obstacles,earthResolved));
 if(transfer&&zone==='valley')scene.add(transfer.group);
 if(hero3d)scene.add(hero3d.root);
 syncPartyRig();
 if(gardenFlag){scene.add(gardenFlag.root);gardenFlag.root.visible=zone==='valley';}
 earthFlags.root.visible=isEarthZone(zone);flags.root.visible=zone==='valley';fieldFlags.root.visible=zone==='field';lakeFlags.root.visible=zone==='lake';worldFlags.root.visible=zone==='world';windFlags.root.visible=zone==='windfield'||zone==='world'||zone==='bridge-village'||zone==='east-port'||zone==='woodwork-village'||forestLocalZone(zone);islandFlags.root.visible=zone==='island';shrineFlags.root.visible=zone==='tenyo';
 if(zone==='field')placeFoothillFlags();
 if(zone==='lake'||zone==='world')for(const s of (zone==='lake'?lakeFlags:worldFlags).root.children)s.position.y=stage.height(s.position.x,s.position.z)+(zone==='world'?1.36:.68);
 if(zone==='windfield'||zone==='world'||zone==='bridge-village'||zone==='east-port'||zone==='woodwork-village'||forestLocalZone(zone))for(let i=0;i<windFlags.root.children.length;i++){const marker=windFlags.root.children[i],p=zone==='world'?worldWindFlagPositions[i]:windFlagEntries[i];const markerY=(zone==='bridge-village'||zone==='east-port'||zone==='woodwork-village'||forestLocalZone(zone))&&(p.asset||p.model==='hermit')?(p.child?1.43:1.72):1.36;marker.position.set(p.x,stage.height(p.x,p.z)+markerY,p.z);}
 if(isEarthZone(zone))for(const marker of earthFlags.root.children)marker.position.y=stage.height(marker.position.x,marker.position.z)+1.15;
 if(zone==='tenyo'){shrineFlags.root.children[1].position.y=stage.height(SHIROTAE_POSITION.x,SHIROTAE_POSITION.z)+1.65;shrineFlags.root.children[2].position.y=stage.height(KYUBI_POSITION.x,KYUBI_POSITION.z)+1.52;}
 if(zone==='island')for(const marker of islandFlags.root.children)marker.position.y=stage.height(marker.position.x,marker.position.z)+.85;
 screen.setAttribute('aria-label',areaCaptionName(zone,hero).replace('北東の大陸','西の大地')+'の3Dマップ');
 first=true;game.dataset.zone=zone;if(frameProbe)game.dataset.sceneLoads=String((Number(game.dataset.sceneLoads)||0)+1);
}
function startEarthEmergence(){
 if(earthEmergence||earthAwake||earthResolved)return;
 clear();earthEmergence={age:0};face=[0,-1];
 game.dataset.guardianEntrance='playing';
 music.playEarthRumble?.();
}
function stepEarthEmergence(dt){
 if(!earthEmergence)return;
 if(!document.hidden)earthEmergence.age=Math.min(GUARDIAN_EMERGENCE_SECONDS,earthEmergence.age+dt);
 if(frameProbe)game.dataset.guardianRise=earthEmergence.age.toFixed(3);
 if(earthEmergence.age>=GUARDIAN_EMERGENCE_SECONDS){
  earthEmergence=null;earthAwake=true;earthSeen=true;game.dataset.guardianEntrance='dialogue';
  const dx=GUARDIAN_AT.x-hero.x,dz=GUARDIAN_AT.z-hero.z,d=Math.hypot(dx,dz)||1;face=[dx/d,dz/d];
  dialogue(EARTH_BEFORE_BATTLE_PAGES,()=>{
   game.dataset.guardianEntrance='done';
   startCombat({id:EARTH_BOSS,zone:'clay',enemy:'guardian',x:GUARDIAN_AT.x,z:GUARDIAN_AT.z+1.1,center:GUARDIAN_AT,minGap:5.5,repeatable:false});
  },true);
 }
}
// Story-only blackout, with the same actual village and existing inhabitants.
function fadeEarthScene(change,after){
 clear();earthSceneFade={age:0,changed:false,change,after};
}
function updateEarthSceneFade(dt){
 if(!earthSceneFade)return;
 const f=earthSceneFade;if(!document.hidden)f.age+=dt;
 const half=.38;
 routeFade.style.background='#000';
 routeFade.style.opacity=String(Math.max(0,1-Math.abs(f.age-half)/half));
 if(!f.changed&&f.age>=half){f.changed=true;routeFade.style.opacity='1';f.change();}
 if(f.age>=half*2){earthSceneFade=null;routeFade.style.opacity='0';routeFade.style.background='';clear();f.after();}
}
function beginEarthCutaway(){
 const back={...hero,face:[...face]};
 fadeEarthScene(()=>{
  earthCutaway={back,ringAge:null};zone='earth';hero.x=3.0;hero.z=-4.05;face=[0,-1];loadRegion();
  stage.setStoryConversation?.(true);
  game.dataset.earthStory='village';
 },()=>dialogue(EARTH_TRAVELLER_PAGES,endEarthCutaway,true));
}
function endEarthCutaway(){
 fadeEarthScene(()=>{
  const back=earthCutaway.back;stage.setStoryConversation?.(false);earthCutaway=null;
  zone='clay';hero.x=back.x;hero.z=back.z;face=back.face;loadRegion();
  game.dataset.earthStory='cave';
 },()=>dialogue(EARTH_BOND_PAGES,beginEarthRepair,true));
}
function beginEarthRepair(){
 if(earthMovie)return;
 clear();bondSince=0;
 const world=sceneFor('world',variant),movieCam=new T.PerspectiveCamera(43,cam.aspect,.09,160);
 world.stage.setResolved(false);
 earthMovie={world,camera:movieCam,t:0};
 routeFade.style.opacity='1';arrivalCaption.hide();
 statusButton.disabled=true;
 game.dataset.earthMovie='playing';
}
function playEarthRepair(dt,now){
 const movie=earthMovie;if(!movie)return false;
 if(!document.hidden)movie.t=Math.min(REPAIR_SECONDS,movie.t+dt);
 const shot=repairShot(movie.t,movie.camera.aspect=cam.aspect);
 movie.camera.fov=shot.fov;movie.camera.updateProjectionMatrix();
 movie.camera.position.fromArray(shot.eye);movie.camera.lookAt(...shot.focus);
 movie.world.stage.setRepairProgress(shot.progress);
 movie.world.stage.update(now/1000,false,movie.camera,{x:53,z:-10});
 routeFade.style.opacity=String(reduce?0:shot.fade);
 if(frameProbe)game.dataset.earthRepairProgress=shot.progress.toFixed(3);
 if(variant==='ink'&&inkPass)inkPass(movie.world.scene,movie.camera);else renderer.render(movie.world.scene,movie.camera);
 if(shot.finished){
  earthResolved=true;earthBell=true;
  movie.world.stage.setResolved(true);stage.setResolved?.(true);
  earthMovie=null;game.dataset.earthMovie='done';game.dataset.earthResolved='true';
  routeFade.style.opacity='0';encounterDelay=now+5200;first=true;clear();
  dialogue(EARTH_INSTRUMENT_PAGES,null,true);
 }
 return true;
}
function travelOldRoad(route){
 if(!route||connection||voyage||cinema!=='off'||talk||teaAction)return false;
 connection={route,elapsed:0,crossed:false};
 arrivalCaption.hide();clear();return true;
}
function updateConnection(now,dt){
 if(!connection)return;
 const c=connection,t=c.elapsed+=dt,duration=c.route.enishi?(reduce?.36:1.65):(reduce?.25:.62),half=duration*.5;
 if(c.route.enishi){routeFade.dataset.enishi=reduce?'reduced':'true';}
 routeFade.style.opacity=String(Math.max(0,1-Math.abs(t-half)/half));
 if(!c.crossed&&t>=half){
  c.crossed=true;routeFade.style.opacity='1';c.route.beforeLoad?.();zone=c.route.map;Object.assign(hero,c.route.position);face=[...c.route.forward];
  loadRegion();
 }
 if(t>=duration){connection=null;routeFade.style.opacity='0';delete routeFade.dataset.enishi;showAreaArrival();clear();}
}
let cinema=openingPick?'waiting':'off', cinemaClock=0,cinemaDistance=0,titleClock=0,titleFrame=-Infinity;
const music=createMusic([$('bgm'),$('title-bgm')],()=>cinemaClock);
const suspendButton=$('suspend'),resumeButton=$('opening-resume'),recordButton=$('write-record'),continueButton=$('opening-record');
let activeSaveSlot=1,titleSlotPending=false;
const browserStorage=()=>{if(qaEntry||debugConfig||exploreDebug||tenyoPreview||boatPreview||earthPreview)return previewStorage;try{return window.localStorage;}catch{return null;}};
// All menus and recovery actions use the joined roster, including each
// member's own progression, arts and current vitals.
function activeFieldParty(){
 return [{id:'hizuki',name:'緋月',heart,base:heroGrowth(heart),vitals:combatVitals,arts:HERO_ARTS,
  portrait:'./runtime/combat-lab/assets/face-camera/hizuki.webp',
  applyVitals:next=>{combatVitals={...combatVitals,...next};}},
  ...(hasShirotae()?[{id:'shirotae',name:'白妙',heart:shirotaeProgress.heart,base:shirotaeGrowth(shirotaeProgress.heart),vitals:shirotaeProgress,arts:WHITE_ARTS,
   portrait:'./runtime/combat-lab/assets/face-camera/white.webp',applyVitals:next=>{shirotaeProgress={...shirotaeProgress,...next};}}]:[])];
}
function applyPartyPatches(patches){
 for(const member of activeFieldParty())if(patches[member.id])member.applyVitals(patches[member.id]);
}
function partyTeaAction(choice){
 if(choice!=='rest'){
  const r=windTeaAction(choice,money,combatVitals,heroGrowth(heart));money=r.money;combatVitals=r.vitals;return r;
 }
 const patches=partyRestView(activeFieldParty(),equipment,WIND_TEA_HP,WIND_TEA_MP);
 if(!Object.keys(patches).length)return {notice:'もう十分に元気だね。'};
 if(money<WIND_TEA_PRICE)return {notice:'所持金が足りません。'};
 money-=WIND_TEA_PRICE;applyPartyPatches(patches);
 return {notice:'お茶で一息ついた。体力と技が回復した。'};
}
function liveShopState(kind,location={}){
 const roomZone=location.zone??zone;
 return {kind,region:roomZone,roadTea:(roomZone==='world'||roomZone==='windfield')&&location.instanceId==='tea',money,vitals:combatVitals,equipment,party:activeFieldParty()};
}
function applyShopResult(next){
 if(next.changed){money=next.money;combatVitals=next.vitals;equipment=next.equipment;}
 return {changed:next.changed,notice:next.notice};
}
const npcNarrative=()=>({...windProgress(),handled:[...handled]});
const lakeRooms=createLakeRooms(game,{
 readNarrative:npcNarrative,
 grantRoomFuujin:(next,location)=>{
  if(zone==='world'&&location.zone===zone&&location.instanceId==='fuujin-hermit'&&lakeRooms.active===location.instanceId){handled=next;stage.setHandled?.(handled);}
 },

 onVisitInn:(zone,id)=>{const inn=innIdentity(zone,id);if(inn)lastInn=inn;},
 readParty:()=>activeFieldParty().map(member=>member.id),
 readRunMultiplier:fast=>equipmentRunMultiplier(equipment,fast),
 readTrade:(kind,location)=>shopTradeView(liveShopState(kind,location)),
 commitTrade:(kind,request,location)=>applyShopResult(settleShopTrade(liveShopState(kind,location),request)),
 equipTrade:(actor,id,location)=>applyShopResult(settleShopEquip(liveShopState('gear',location),actor,id)),

 inspectLoot:(room,id)=>LOOT[id]?.zone===zone&&LOOT[id]?.room===room?obtainLoot(id):'何もない。',
 readGear:()=>gearShopView(money,heart,equipment,zone),
 transactGear:(id,mode)=>{
  const next=equipmentAction(money,equipment,id,mode);
  money=next.money;equipment=next.equipment;return next.notice;
 },
 readShop:()=>{const heroStats=heroGrowth(heart);return {
  money,hp:combatVitals.hp,maxHp:heroStats.hp,mp:combatVitals.mp,maxMp:heroStats.mp,reliefAvailable:Object.keys(innReliefPatches(money,activeFieldParty(),equipment)).length>0,
  items:countItem(combatVitals,'bag','dumpling'),itemName:ITEM_NAME,price:ITEM_DEFS.dumpling.price,itemRecovery:ITEM_DEFS.dumpling.hpPercent,maxItems:BAG_LIMIT,goods:(zone==='world'||zone==='windfield')&&lakeRooms.active!=='bridge-tool-shop'?shopItems(combatVitals,zone).filter(i=>i.id==='dumpling'):shopItems(combatVitals,zone)
 };},
 buyDumpling:()=>{
  const bought=buyShopItem(money,combatVitals,'dumpling',zone);money=bought.money;combatVitals=bought.vitals;
  return bought.notice;
 },
 buyItem:id=>{const bought=buyShopItem(money,combatVitals,id,zone);money=bought.money;combatVitals=bought.vitals;return bought.notice;},
 restTea:()=>partyTeaAction('rest').notice,
 innPrice:INN_PRICE,
 crow:music.playInnCrow,
 hasRecord:()=>Boolean(loadRecord(browserStorage(),activeSaveSlot)),
 listSlots:()=>listSaveSlots(browserStorage(),gardenOpen),
 currentSlot:()=>activeSaveSlot,
 record:(interior,slot)=>saveRecord(interior,slot),
 openMenu:(interior,release)=>openFieldMenu({interior,release}),
 rest:()=>{
  if(money<INN_PRICE){
   const patches=innReliefPatches(money,activeFieldParty(),equipment);
   if(!Object.keys(patches).length)return {stayed:false,notice:'もう十分に元気ですね。'};
   applyPartyPatches(patches);
   return {stayed:false,notice:'宿の人が賄いを分けてくれた。体力と技が半分まで回復した。'};
  }
  const rested=restAtLakeInn(money,combatVitals,heroGrowth(heart),innCheckpoint(innIdentity(zone,lakeRooms.active))?.name??'宿');
  money=rested.money;combatVitals=rested.vitals;
  let saveNotice='';
  if(rested.stayed){
   partyHealthFull();
   lastInn=innIdentity(zone,lakeRooms.active);
   if(!writeSuspend(browserStorage(),checkpointState(innCheckpoint(lastInn)),gardenOpen,activeSaveSlot))saveNotice=AUTO_SAVE_FAILURE;
  }
  return {stayed:rested.stayed,notice:rested.notice,saveNotice};
 },
 onClose:(id,portal)=>{
  const point=roomExteriorPoint(zone,id,portal);
  if(point){Object.assign(hero,point);face=[0,1];}
  delete game.dataset.lakeRoom;showAreaArrival();clear();game.focus({preventScroll:true});
 }
});
const statusButton=$('hero-status-button'),statusPanel=$('hero-status-panel');
const canInspect=()=>!forestAftermath&&!forestResume&&!windEntrance&&!graphicsContext.lost&&!debugConfig&&!lakeRooms.active&&game.dataset.ready==='true'&&cinema==='off'&&!talk&&!teaAction&&!connection&&!skirmish&&!battleLoading&&!shrineRetreat&&!voyage&&!earthMovie&&!earthEmergence&&!earthSceneFade&&!earthCutaway;
const fieldMenu=bindExplorationMenu(statusPanel),menuNotice=statusPanel.querySelector('[data-menu-note]');
const menuParty=statusPanel.querySelector('[data-menu-party]');
let roomMenu=null;
const canUseMenu=()=>statusPanel.open&&(roomMenu?lakeRooms.active===roomMenu.interior.id:canInspect());
const canWriteFieldRecord=()=>!roomMenu&&canUseMenu()&&canRecordAt(zone);
let statusActor='hizuki',magicActor='hizuki',magicArt=null,magicTargeting=false;
const statusTabs=statusPanel.querySelector('[data-status-actors]'),magicTabs=statusPanel.querySelector('[data-magic-actors]');
const magicList=statusPanel.querySelector('[data-magic-list]'),magicTargets=statusPanel.querySelector('[data-magic-targets]'),magicCast=statusPanel.querySelector('[data-field-menu-cast]');
function memberTabs(container,party,selected,kind,onSelect){
 container.replaceChildren(...party.map(member=>{
  const b=document.createElement('button');b.type='button';b.dataset[kind+'Actor']=member.id;
  b.setAttribute('aria-pressed',String(selected===member.id));setRubyText(b,member.name);
  b.onclick=()=>{if(canUseMenu())onSelect(member.id);};return b;
 }));
}
function renderStatusMenu(){
 const party=activeFieldParty(),v=partyStatusView(party,equipment,statusActor);if(!v)return;
 statusActor=v.member.id;
 memberTabs(statusTabs,party,statusActor,'status',id=>{statusActor=id;renderStatusMenu();});
 for(const e of statusPanel.querySelectorAll('[data-field-page="status"] [data-stat]'))setRubyText(e,v.values[e.dataset.stat]);
}
function enishiState(){
 return {...windProgress(),handled,zone,vitals:combatVitals,indoors:Boolean(roomMenu),busy:!roomMenu&&!canInspect(),dock:innerVesselDock,mooring:innerMooring,sailing:Boolean(innerSail),terrain:innerSeaTerrain};
}
function beginEnishiWarp(id){
 if(!canUseMenu())return false;
 const plan=planEnishiWarp(enishiState(),id);if(!plan)return false;
 const route={...plan.route,beforeLoad:()=>{
  combatVitals=plan.vitals;innerSail=null;innerVesselDock=plan.vessel.dock;innerMooring=plan.vessel.mooring;voyage=null;
  music.playEnishiSE('arrive');encounterDelay=performance.now()+4000;
 }};
 if(!travelOldRoad(route))return false;
 statusPanel.close();music.playEnishiSE('depart');return true;
}
function renderMagicMenu(){
 const party=activeFieldParty(),member=partyStatusView(party,equipment,magicActor)?.member;if(!member)return;
 magicActor=member.id;memberTabs(magicTabs,party,magicActor,'magic',id=>{magicActor=id;magicArt=null;magicTargeting=false;renderMagicMenu();menuNotice.textContent='';});
 const arts=partyArtView(party,equipment,magicActor);
 if(magicActor==='hizuki'&&enishiLearned(handled)){
  const progress=enishiState(),targets=enishiDestinations(progress).filter(d=>planEnishiWarp(progress,d.id));
  arts.push({id:'enishiWarp',kind:'travel',name:ENISHI_NAME,cost:ENISHI_COST,targets,enabled:targets.length>0});
 }
 if(!arts.some(a=>a.id===magicArt)){magicArt=arts.find(a=>a.kind==='heal')?.id??arts[0]?.id??null;magicTargeting=false;}
 magicList.replaceChildren();
 for(const art of arts){
  const row=document.createElement('button'),label=document.createElement('strong'),desc=document.createElement('small');
  row.type='button';row.dataset.magicArt=art.id;row.className='inventory-row';
  row.setAttribute('aria-pressed',String(art.id===magicArt));setRubyText(label,art.name+'　技 '+art.cost);
  setRubyText(desc,art.kind==='heal'?'仲間の体力を回復する。':art.kind==='travel'?'屋外で、訪れた村や里へ移動する。':'戦闘中に使う術。');
  row.append(label,desc);row.onclick=()=>{if(!canUseMenu())return;magicArt=art.id;magicTargeting=false;renderMagicMenu();menuNotice.textContent='';};magicList.append(row);
 }
 if(!arts.length){const p=document.createElement('p');setRubyText(p,'なし');magicList.append(p);}
 const art=arts.find(a=>a.id===magicArt);
 magicCast.disabled=!art?.enabled;
 magicTargets.replaceChildren();setMenuLayer(magicTargets,magicTargeting&&Boolean(art?.enabled),()=>{magicTargeting=false;renderMagicMenu();});
 const enishiPicking=!magicTargets.hidden&&art.kind==='travel';
 statusPanel.querySelector('[data-field-page=magic]').dataset.enishiPicking=String(enishiPicking);
 if(!magicTargets.hidden){
  const label=document.createElement('p');setRubyText(label,art.kind==='travel'?ENISHI_NAME+'　技 '+ENISHI_COST+'　どこへ向かいますか？':'誰に使いますか？');magicTargets.append(label);
  if(art.kind==='travel')for(const destination of art.targets){
   const b=document.createElement('button');b.type='button';b.dataset.enishiDestination=destination.id;
   setRubyText(b,destination.name);b.onclick=()=>beginEnishiWarp(destination.id);magicTargets.append(b);
  }
  else for(const id of art.targets){
   const b=document.createElement('button');b.type='button';b.dataset.magicTarget=id;
   setRubyText(b,party.find(m=>m.id===id).name);b.onclick=()=>{
    if(!canUseMenu())return;
    const current=activeFieldParty(),healed=partyRecovery(current,equipment,magicActor,magicArt,id);if(!healed)return;
    applyPartyPatches(healed.patches);magicTargeting=false;refreshFieldMenu();
    setRubyText(menuNotice,current.find(m=>m.id===id).name+'の体力が '+healed.amount+' 回復した。');
   };magicTargets.append(b);
  }
  const b=document.createElement('button');b.type='button';b.className='menu-cancel';setRubyText(b,'やめる');b.onclick=()=>{magicTargeting=false;renderMagicMenu();};magicTargets.append(b);
 }
}
magicCast.onclick=()=>{if(canUseMenu()&&!magicCast.disabled){magicTargeting=true;renderMagicMenu();}};
function refreshFieldMenu(){
 const allowed=!roomMenu&&canRecordAt(zone);
 recordButton.disabled=!allowed;
 suspendButton.disabled=false;
 $('record-help').textContent=Boolean(innIdentity(zone,roomMenu?.interior.id))?'記録するには、宿屋の受付に話しかけてください。':allowed?'旅を記録します。記録のあともそのまま遊べます。':'記録できるのは、広域フィールドと各村の宿屋です。';
 setRubyText(statusPanel.querySelector('[data-stat=money]'),money+' 両');
 const keyList=statusPanel.querySelector('[data-bond-instruments]');
 const keys=bondInstruments({mizuchiResolved,earthResolved,windFlags:windStoryFlags,handled});
 keyList.replaceChildren(...keys.map(item=>{const li=document.createElement('li');setRubyText(li,item.name);li.title=item.description;return li;}));
 const shells=moonShellCount(handled);
 if(shells){const li=document.createElement('li');setRubyText(li,MOON_SHELL_NAME+'　'+shells+'個');keyList.append(li);}
 if(handled.includes(TIDE_BELL_ID)){
  const li=document.createElement('li'),button=document.createElement('button'),desc=document.createElement('small');
  button.type='button';button.className='inventory-row';button.dataset.tideBell='use';button.setAttribute('aria-label',TIDE_BELL_NAME+'を鳴らす');
  const name=document.createElement('strong');setRubyText(name,TIDE_BELL_NAME+'　鳴らす');setRubyText(desc,TIDE_BELL_DESCRIPTION);
  button.append(name,desc);button.onclick=()=>{
   if(!canUseMenu()||!handled.includes(TIDE_BELL_ID))return;
   const rings=!roomMenu&&tideBellSignal(handled,zone,hero);
   if(rings)music.playTideBell();
   setRubyText(menuNotice,rings?'潮音の鈴が、かすかに鳴った。':'潮音の鈴は鳴らなかった。');
  };li.append(button);keyList.append(li);
 }
 if(handled.includes(BAMBOO_FLASK_ID)){
  const li=document.createElement('li'),button=document.createElement('button'),name=document.createElement('strong'),desc=document.createElement('small');
  button.type='button';button.className='inventory-row';button.dataset.bambooFlaskOpen='';
  setRubyText(name,BAMBOO_FLASK_NAME+'　使う');setRubyText(desc,'体力を'+BAMBOO_FLASK_HEAL+'回復。何度でも使える。');
  button.append(name,desc);button.disabled=!activeFieldParty().some(member=>bambooFlaskRecovery(handled,activeFieldParty(),equipment,member.id));
  button.onclick=()=>{if(!canUseMenu()||button.disabled)return;inventorySelection.operation='flask';renderInventoryMenu();};
  li.append(button);keyList.append(li);
 }
 if(!keys.length&&!shells&&!handled.includes(TIDE_BELL_ID)&&!handled.includes(BAMBOO_FLASK_ID)){const li=document.createElement('li');li.textContent='なし';keyList.append(li);}
 renderMenuParty(menuParty,activeFieldParty().map(member=>{
  const stats=equippedActor(member.base,equipment,member.id);
  return {...member,level:stats.level,hp:member.vitals.hp,maxHp:stats.hp,mp:member.vitals.mp,maxMp:stats.mp};
 }));
 renderStatusMenu();renderMagicMenu();
 renderInventoryMenu();
 renderEquipmentMenu();
}
let inventorySelection={location:'hizuki',id:null,operation:null},equipmentSelection={actor:'hizuki',slot:'weapon'};
const inventoryTabs=statusPanel.querySelector('.inventory-tabs');
const inventoryUse=statusPanel.querySelector('[data-inventory-use]'),inventoryTransfer=statusPanel.querySelector('[data-inventory-transfer]');
const inventoryTargets=statusPanel.querySelector('[data-inventory-targets]');
function selectInventoryLocation(location){
 inventorySelection={location,id:null,operation:null};renderInventoryMenu();statusPanel.querySelector('.inventory-scroll').scrollTop=0;menuNotice.textContent='';
}
function renderInventoryMenu(){
 const party=activeFieldParty(),holder=statusPanel.querySelector('[data-inventory-list]');
 const tabs=inventoryLocations(party);
 if(!tabs.some(tab=>tab.id===inventorySelection.location))inventorySelection={location:tabs[0].id,id:null,operation:null};
 const {location}=inventorySelection,isKey=location===KEY_INVENTORY_LOCATION;
 statusPanel.querySelector('[data-inventory-normal]').hidden=isKey;
 statusPanel.querySelector('[data-inventory-key]').hidden=!isKey;
 inventoryUse.closest('.inventory-actions').hidden=isKey;
 inventoryTabs.replaceChildren();inventoryTabs.dataset.count=String(tabs.length);
 for(const {id:loc,label} of tabs){
  const tab=document.createElement('button');tab.type='button';tab.dataset.inventoryTab=loc;
  tab.setAttribute('aria-pressed',String(location===loc));setRubyText(tab,label);
  tab.onclick=()=>{if(canUseMenu())selectInventoryLocation(loc);};inventoryTabs.append(tab);
 }
 if(isKey){
  inventorySelection.id=null;
  inventoryUse.disabled=inventoryTransfer.disabled=true;
  const picking=inventorySelection.operation==='flask';
  const cancel=()=>{inventorySelection.operation=null;renderInventoryMenu();};
  inventoryTargets.replaceChildren();setMenuLayer(inventoryTargets,picking,cancel);
  if(picking){
   const label=document.createElement('p');setRubyText(label,BAMBOO_FLASK_NAME+'：誰に使いますか？');inventoryTargets.append(label);
   for(const member of party){
    const button=document.createElement('button');button.type='button';button.dataset.bambooFlask=member.id;
    setRubyText(button,member.name);button.disabled=!bambooFlaskRecovery(handled,party,equipment,member.id);
    button.onclick=()=>{
     if(!canUseMenu())return;
     const r=bambooFlaskRecovery(handled,activeFieldParty(),equipment,member.id);if(!r)return;
     applyPartyPatches(r.patches);inventorySelection.operation=null;refreshFieldMenu();
     setRubyText(menuNotice,member.name+'の体力が '+r.amount+' 回復した。');
    };inventoryTargets.append(button);
   }
   const button=document.createElement('button');button.type='button';button.className='menu-cancel';setRubyText(button,'やめる');button.onclick=cancel;inventoryTargets.append(button);
  }
  return;
 }
 const ids=Object.keys(ITEM_DEFS).filter(id=>countItem(combatVitals,location,id)>0);
 if(!ids.includes(inventorySelection.id)){inventorySelection.id=ids[0]??null;inventorySelection.operation=null;}
 const memberName=id=>id==='bag'?'ふくろ':party.find(m=>m.id===id)?.name??'';
 setRubyText(statusPanel.querySelector('[data-stat="items"]'),location==='bag'?'ふくろ '+ids.reduce((n,id)=>n+countItem(combatVitals,location,id),0)+' 個':memberName(location)+' '+carriedTotal(combatVitals,location)+'/'+CARRY_LIMIT+' 個');
 holder.replaceChildren();
 for(const id of ids){
  const row=document.createElement('button'),name=document.createElement('strong'),desc=document.createElement('small'),n=document.createElement('span');
  row.type='button';row.className='inventory-row';row.dataset.itemId=id;row.setAttribute('aria-pressed',String(inventorySelection.id===id));
  setRubyText(name,ITEM_DEFS[id].name);setRubyText(desc,itemDescription(id));n.textContent='×'+countItem(combatVitals,location,id);row.append(name,desc,n);
  row.onclick=()=>{if(!canUseMenu())return;inventorySelection.id=id;inventorySelection.operation=null;renderInventoryMenu();};holder.append(row);
 }
 if(!ids.length){const p=document.createElement('p');p.textContent='なし';holder.append(p);}
 const id=inventorySelection.id,def=ITEM_DEFS[id],transferTo=id?inventoryTransferTargets(combatVitals,party,location,id):[];
 const recoverTo=!def?[]:party.filter(m=>canUseItem({...combatVitals,hp:m.vitals.hp,mp:m.vitals.mp},equippedActor(m.base,equipment,m.id),id,location)).map(m=>m.id);
 inventoryUse.disabled=!recoverTo.length;
 inventoryTransfer.disabled=!transferTo.length;
 setRubyText(inventoryTransfer,location==='bag'?'持たせる':'渡す');
 inventoryTargets.replaceChildren();setMenuLayer(inventoryTargets,Boolean(inventorySelection.operation),()=>{inventorySelection.operation=null;renderInventoryMenu();});
 if(inventorySelection.operation){
  const operation=inventorySelection.operation,targets=operation==='transfer'?transferTo:recoverTo;
  if(!targets.length){inventorySelection.operation=null;setMenuLayer(inventoryTargets,false);return;}
  const label=document.createElement('p');setRubyText(label,operation==='transfer'?'誰に渡しますか？':'誰に使いますか？');inventoryTargets.append(label);
  for(const to of targets){
   const b=document.createElement('button');b.type='button';b.dataset.inventoryDestination=to;setRubyText(b,memberName(to));b.onclick=()=>{
    if(!canUseMenu())return;
    if(operation==='transfer'){
     const next=transferItem(combatVitals,location,to,id);if(!next)return;
     combatVitals=next;inventorySelection.operation=null;refreshFieldMenu();
     setRubyText(menuNotice,to==='bag'?'ふくろに戻した。':memberName(to)+'に持たせた。');return;
    }
    const member=activeFieldParty().find(m=>m.id===to);if(!member)return;
    const stats=equippedActor(member.base,equipment,member.id);
    const next=fieldRecovery(id,stats,{...combatVitals,hp:member.vitals.hp,mp:member.vitals.mp},location);if(!next)return;
    const hp=next.hp-member.vitals.hp,mp=next.mp-member.vitals.mp;
    combatVitals={...combatVitals,items:next.items,inventory:next.inventory};
    member.applyVitals({hp:next.hp,mp:next.mp});
    inventorySelection.operation=null;refreshFieldMenu();
    setRubyText(menuNotice,member.name+'の'+(hp?'体力が '+hp:'技が '+mp)+' 回復した。');
   };inventoryTargets.append(b);
  }
  const cancel=document.createElement('button');cancel.type='button';cancel.className='menu-cancel';setRubyText(cancel,'やめる');cancel.onclick=()=>{inventorySelection.operation=null;renderInventoryMenu();};inventoryTargets.append(cancel);
 }
}
inventoryUse.onclick=()=>{if(canUseMenu()&&!inventoryUse.disabled){inventorySelection.operation='use';renderInventoryMenu();}};
inventoryTransfer.onclick=()=>{if(canUseMenu()&&!inventoryTransfer.disabled){inventorySelection.operation='transfer';renderInventoryMenu();}};
function renderEquipmentMenu(){
 const holder=statusPanel.querySelector('[data-equipment-body]');
 renderEquipmentPage(holder,{equipment,party:activeFieldParty(),selection:equipmentSelection,onSelect:next=>{
  if(!canUseMenu())return;equipmentSelection=next;renderEquipmentMenu();menuNotice.textContent='';
 },onEquip:({actor,slot,id,name})=>{
  if(!canUseMenu()||!activeFieldParty().some(m=>m.id===actor))return;
  const next=selectEquipment(equipment,slot,id,actor);if(!next)return;
  equipment=next;equipmentSelection={actor,slot,id,overlay:false};refreshFieldMenu();
  setRubyText(menuNotice,name+(id?'を装備した。':'に戻した。'));
 }});
}
function openFieldMenu(room=null){
 if(statusPanel.open||roomMenu||!(room?lakeRooms.active===room.interior.id:canInspect()))return false;
 roomMenu=room;clear();statusActor=magicActor='hizuki';magicArt=null;magicTargeting=false;inventorySelection={location:'hizuki',id:null,operation:null};equipmentSelection={actor:'hizuki',slot:'weapon'};
 refreshFieldMenu();menuNotice.textContent='';fieldMenu.reset();game.dataset.commandMenu='';
 statusPanel.showModal();fieldMenu.focus();
 return true;
}
statusButton.onclick=()=>openFieldMenu();
statusPanel.addEventListener('close',()=>{
 const previousRoom=roomMenu;roomMenu=null;
 delete game.dataset.commandMenu;clear();
 if(previousRoom)previousRoom.release();
 else if(cinema==='off')statusButton.focus({preventScroll:true});
});
const openingStatus=$('opening-status');
function showOpeningStatus(message){
 setRubyText(openingStatus,message);openingStatus.hidden=!message;
}
const openingLaunch=createOpeningLaunchGate(()=>game.dataset.ready==='true',()=>{
 showOpeningStatus('読み込み中です。準備ができ次第、開始します。');
 resumeButton.disabled=continueButton.disabled=$('opening-start').disabled=true;
});
function launchFromTitle(action){
 if(cinema!=='waiting')return;
 openingLaunch.request(()=>{
  showOpeningStatus('');refreshResume();$('opening-start').disabled=false;action();
 });
}
function refreshResume(){
 const slots=listSaveSlots(browserStorage(),gardenOpen);
 resumeButton.disabled=!slots.some(row=>row.suspend.status==='valid');
 continueButton.disabled=!slots.some(row=>row.record.status==='valid');
 return slots;
}
function applyCheckpoint(slot){
 forestAftermath=null;forestResume=false;
 zone=slot?.zone??'valley';
 hero.x=slot?.x??spawn.x;hero.z=slot?.z??spawn.z;
 if(zone==='windfield'){Object.assign(hero,toContinuousWorld(hero));zone='world';}
 face=slot?.face??[Math.sin(initialYaw),-Math.cos(initialYaw)];
 gateStory=slot?.gateStory??'unmet';opened=gateStory==='helped';thanked=slot?.thanked??false;
 innerSail=slot?.innerSail?{...slot.innerSail}:null;innerVesselDock=slot?.innerVesselDock??'wind';innerMooring=slot?.innerMooring?validateInnerMooring(slot.innerMooring,innerSeaTerrain,innerSeaFootWalkable,(slot.windFlags&WIND_FLAGS.joined)?2:1):null;
 voyage=null;lakeCrossed=slot?.lakeCrossed??false;farStoneSeen=slot?.farStoneSeen??false;earthSeen=slot?.earthSeen??false;earthResolved=slot?.earthResolved??false;earthBell=slot?.earthBell??earthResolved;earthBriefed=earthBriefedFromSave(slot);earthEmergence=null;earthAwake=earthResolved;earthCutaway=null;earthSceneFade=null;earthMovie=null;earthTrace=slot?.earthTrace??false;shirotaeFlags=slot?.shirotaeFlags??0;windStoryFlags=slot?.windFlags??0;shirotaeProgress=slot?.shirotaeProgress?{...slot.shirotaeProgress}:null;heart=slot?.heart??0;money=slot?.money??0;equipment=equipmentCopy(slot?.equipment);if(!debugConfig)equipment=ensureStarterGear(equipment,'hizuki');if(hasShirotae())equipment=ensureStarterGear(equipment,'shirotae');lastInn=slot?.lastInn;
 combatVitals=migrateInventory(slot?.combatVitals?{hp:heroGrowth(heart).hp,mp:heroGrowth(heart).mp,items:OPENING_ITEMS,...slot.combatVitals}:openingVitals(heroGrowth(heart)));handled=slot?.handled??[];encounterDelay=0;forestResume=zone==='forest-sanctum'&&Boolean(forestContinuationStep(handled));
 teaState=slot?.teaState??'ready';stoneSeen=slot?.stoneSeen??false;lakeClues=slot?.lakeClues??0;mizuchiSeen=slot?.mizuchiSeen??false;mizuchiResolved=slot?.mizuchiResolved??false;lookMizuchi=false;mizuchiSince=bondSince=0;game.dataset.mizuchiResolved=String(mizuchiResolved);
 game.dataset.gateStory=gateStory;game.dataset.teaStory=teaState;
 game.dataset.sluice=opened?'open':'closed';game.dataset.petal=stoneSeen?'found':'';
 phase=0;arrived=false;gateCutUntil=0;arrivalCaption.hide();
 routeFade.style.opacity='0';clear();
 loadRegion(Boolean(slot));
}
function checkpointState(extra={}){
 return {zone,...hero,face,...(innerSail?{innerSail:{...innerSail}}:{}),...(innerVesselDock!=='wind'?{innerVesselDock}:{}),...(innerMooring?{innerMooring:{berth:{...innerMooring.berth},board:{...innerMooring.board}}}:{}),gateStory,thanked,teaState,stoneSeen,lakeClues,mizuchiSeen,mizuchiResolved,shirotaeFlags,windFlags:windStoryFlags,shirotaeProgress:shirotaeProgress??undefined,lakeCrossed,farStoneSeen,earthSeen,earthResolved,earthTrace,earthBell,earthBriefed,combatVitals,handled,heart,money,equipment,lastInn,...extra};
}
function indoorCheckpoint(interior){
 const point=roomExteriorPoint(zone,interior.id);
 return point?{...point,face:[0,-1],interior}:null;
}
function saveRecord(interior,slot=activeSaveSlot){
 const position=interior?indoorCheckpoint(interior):{};
 if(!position||(interior?lakeRooms.active!==interior.id:!canWriteFieldRecord()))return 'ここでは記録できません。';
 if(!writeRecord(browserStorage(),checkpointState(position),slot))return '旅を記録できませんでした。';
 activeSaveSlot=slot;return '記録 '+slot+' に旅を記録しました。';
}
recordButton.onclick=async()=>{
 if(!canWriteFieldRecord()||recordButton.disabled)return;
 recordButton.disabled=true;
 try{const slot=await openSaveSlots(document,listSaveSlots(browserStorage(),gardenOpen),'record-save',activeSaveSlot);
  if(slot!==null&&canWriteFieldRecord())menuNotice.textContent=saveRecord(undefined,slot);
 }finally{recordButton.disabled=!canWriteFieldRecord();}
};
function suspendJourney(interior){
 const position=interior?indoorCheckpoint(interior):{};
 if(!position||!writeSuspend(browserStorage(),checkpointState(position),gardenOpen,activeSaveSlot))return '中断データを保存できませんでした。このまま遊べます。';
 if(interior)lakeRooms.dismiss();
 $('status').hidden=true;
 applyCheckpoint(null);cinemaClock=cinemaDistance=titleClock=0;titleFrame=-Infinity;
 cinema='waiting';game.dataset.cinema='waiting';opening.dataset.state='waiting';
 opening.hidden=false;statusPanel.close();refreshResume();resumeButton.focus({preventScroll:true});
 return '';
}
suspendButton.onclick=()=>{
 if(canUseMenu())menuNotice.textContent=suspendJourney(roomMenu?.interior);
};
function resumeJourney(read,slotNumber){
 if(cinema!=='waiting'||game.dataset.ready!=='true')return;
 const slot=read(browserStorage());if(!slot){refreshResume();return;}
 try{applyCheckpoint(slot);}
 catch(error){console.error('Could not restore saved journey',error);showOpeningStatus('再開できませんでした。中断データは残っています。ページを再読み込みしてください。');refreshResume();return;}
 activeSaveSlot=slotNumber;endOpening();
 if(slot.rescueLoss!==undefined)wakeAtInn(innCheckpoint(lastInn),slot.rescueLoss,slot.rescueBy);
 else if(slot.interior&&lakeRooms.open(slot.interior.id,{zone,interior:slot.interior,travellerDeparted:lakeCrossed})){arrivalCaption.hide();game.dataset.lakeRoom=slot.interior.id;}
}
async function chooseTitleSlot(mode){
 if(titleSlotPending||cinema!=='waiting')return;
 titleSlotPending=true;
 try{
  const slots=listSaveSlots(browserStorage(),gardenOpen);
  let slot=directSlot(slots,mode);
  if(mode==='new'&&!slotChoices(slots,mode).length){
   // Denied storage must not prevent playing a new adventure.
   showSaveNotice(document,'保存先を利用できません。データは上書きせず冒険を開始します。');
   activeSaveSlot=0;startOpening();return;
  }
  if(slot===null)slot=await openSaveSlots(document,slots,mode,activeSaveSlot);
  if(slot===null||cinema!=='waiting')return;
  if(mode==='new'){activeSaveSlot=slot;startOpening();}
  else resumeJourney(storage=>mode==='record-load'?loadRecord(storage,slot):loadSuspend(storage,gardenOpen,slot),slot);
 }finally{titleSlotPending=false;}
}
resumeButton.onclick=()=>launchFromTitle(()=>chooseTitleSlot('suspend-load'));
continueButton.onclick=()=>launchFromTitle(()=>chooseTitleSlot('record-load'));
window.addEventListener('storage',e=>{if(cinema==='waiting')refreshResume();});
function startOpening(){
 if(cinema!=='waiting'||game.dataset.ready!=='true')return;
 // Cold starts must get the same worn starting pieces as loaded checkpoints.
 equipment=ensureStarterGear(equipment,'hizuki');
 cinema='playing';cinemaClock=0;cinemaDistance=0;game.dataset.cinema='playing';
 opening.dataset.state='playing';loadRegion();clear();$('opening-skip').focus({preventScroll:true});
}
function endOpening(){
 cinema='off';game.dataset.cinema='done';opening.hidden=true;game.focus({preventScroll:true});
 showAreaArrival();
 clear();first=true;shadow.visible=true;actor.visible=!use3D;if(hero3d)hero3d.root.visible=use3D;transfer?.update(0,0,reduce);
}
$('opening-start').onclick=()=>launchFromTitle(()=>chooseTitleSlot('new'));
$('opening-skip').onclick=endOpening;
if(openingPick){game.dataset.cinema='waiting';opening.hidden=false;opening.dataset.state='waiting';refreshResume();}

function renderTitle(now,dt){
 if(document.hidden)return;
 titleClock+=dt;
 if(now-titleFrame<(reduce?110:1000/24))return;
 titleFrame=now;
 const shot=sampleTitleDemo(titleClock,cam.aspect,reduce);
 const demo=sceneFor(shot.zone,variant);
 for(const update of demo.scene.userData.regionalFoliageFocus??[])update(null);
 actor.visible=shadow.visible=false;if(hero3d)hero3d.root.visible=false;
 for(const flag of [flags,fieldFlags,lakeFlags,worldFlags,windFlags,islandFlags,shrineFlags,earthFlags])flag.root.visible=false;
 transfer?.update(0,0,reduce);
 if(cam.fov!==shot.fov){cam.fov=shot.fov;cam.updateProjectionMatrix();}
 applyWalkingLens(cam,0);
 cam.position.fromArray(shot.eye);cam.lookAt(...shot.focus);
 const t=reduce?0:titleClock;
 demo.stage.update(t,false,cam,shot.listen,'unmet',t);
 $('opening-fade').style.opacity=shot.fade.toFixed(3);
 sound.update(shot.listen,shot.yaw,false,titleClock,shot.zone,.55);
 if(frameProbe)game.dataset.titleShot=shot.id;
 if(inkPass)inkPass(demo.scene,cam);else renderer.render(demo.scene,cam);
}
const playLens=()=>explorationLens(cam.aspect);let drawSize=null;
function resize(){
 if(graphicsContext.lost)return;
 const ratio=renderPixelRatio(devicePixelRatio??1,graphicsProfile);
 if(ratio!==drawDpr){drawDpr=ratio;renderer.setPixelRatio(ratio);drawSize=null;}
 game.dataset.graphics=graphicsProfile;game.dataset.drawDpr=renderer.isSoftware?'cpu':String(drawDpr);
 const width=Math.max(1,game.clientWidth),height=Math.max(1,game.clientHeight);
 const layout=game.hasAttribute('data-encounter')?battleViewport(width,height):null;
 if(layout)game.dataset.battleLayout=layout.side;
 else delete game.dataset.battleLayout;
 // Restore the original full-game projection in every mode. HUD never changes it.
 const w=width,h=height;
 if(drawSize?.[0]===w&&drawSize?.[1]===h)return;
 drawSize=[w,h];cam.aspect=w/h;cam.fov=playLens();cam.updateProjectionMatrix();renderer.setSize(w,h,false);
}
new ResizeObserver(resize).observe(game);resize();
const pad=$('pad'), knob=pad.querySelector('span'),portraitMode=window.matchMedia('(orientation: portrait)');
const portraitSwipe=bindPortraitSwipe(screen,{portrait:()=>portraitMode.matches,canStart:()=>canInspect()&&!statusPanel.open&&pid===null,canTap:()=>pid===null&&!statusPanel.open&&(canInspect()||!!talk),onTap:()=>action(),onInput:state=>{touch=state;if(frameProbe)game.dataset.swipeStrength=String(state.strength);}});
function joystick(e){
 const b=pad.getBoundingClientRect(), x=e.clientX-b.x-b.width*.5,z=e.clientY-b.y-b.height*.5;
 const reach=b.width*.32;touch=readStick(x,z,reach,touch.fast);
 knob.style.transform=`translate(${touch.x*reach}px,${touch.z*reach}px)`;pad.dataset.run=String(touch.fast);
}
pad.addEventListener('pointerdown',e=>{if(pid!==null||statusPanel.open)return;portraitSwipe.reset();pid=e.pointerId;pad.setPointerCapture(pid);joystick(e);});
pad.addEventListener('pointermove',e=>{if(pid===e.pointerId)joystick(e);});
function untouch(){pid=null;touch=NEUTRAL_STICK;knob.style.transform='';delete pad.dataset.run;}for(const e of ['pointercancel','pointerup','lostpointercapture'])pad.addEventListener(e,ev=>{if(pid===ev.pointerId)untouch();});
function clear(){playerPassage.reset();inputs.clear();portraitSwipe.reset();untouch();}window.matchMedia('(orientation: portrait)').addEventListener('change',clear);window.addEventListener('blur',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
const move=new Set(['arrowleft','arrowright','arrowup','arrowdown','w','a','s','d','shift']);
function updateSoundButtons(){
 for(const button of soundButtons){
  button.setAttribute('aria-pressed',String(sound.enabled));
  button.textContent='環境音'+(sound.enabled?' 入':' 切');
 }
}
function toggleSound(){sound.toggle();updateSoundButtons();}
for(const button of soundButtons)button.addEventListener('click',toggleSound);
updateSoundButtons();
window.addEventListener('keydown',e=>{
 const k=e.key.toLowerCase();
 if(lakeRooms.active||statusPanel.open||earthMovie||earthEmergence||earthSceneFade)return;
 if(cinema!=='off'){if(k==='escape'&&cinema==='playing')endOpening();return;}
 if(k==='m'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey){e.preventDefault();statusButton.click();return;}
 if(move.has(k)){e.preventDefault();inputs.add(k);}
 if(isWindTeaChoice()&&(k==='enter'||k===' ')&&e.target.closest?.('[data-wind-tea]'))return;
 if((k==='e'||k==='enter'||k===' ')&&!e.repeat&&(k==='e'||talk||!e.target.closest('button'))){e.preventDefault();action();}
 if(k==='escape'&&talk&&!talk.locked)closeDialog();
});
window.addEventListener('keyup',e=>inputs.delete(e.key.toLowerCase()));
$('next').onclick=action;bindDialogueTap($('story'),()=>{if(talk)action();});
let dialogueClosedAt=-Infinity,actionPartner=null;
const teaOptions=$('wind-tea-options');
const isWindTeaChoice=()=>talk?.pages[talk.i]?.[2]==='wind-tea-choice';
function showWindTeaChoice(active){
 teaOptions.hidden=!active;
 $('next').hidden=active;$('story-hint').hidden=active;
 if(active)for(const b of teaOptions.querySelectorAll('button'))setRubyText(b,WIND_TEA_CHOICES[b.dataset.windTea]);
}
teaOptions.addEventListener('click',event=>{
 const b=event.target.closest('button[data-wind-tea]');
 if(!b||!isWindTeaChoice())return;
 event.stopPropagation();
 const r=partyTeaAction(b.dataset.windTea);
 const partner=talk.npcId;closeDialog();
 if(r.notice){dialog('茶屋の主人',[r.notice]);talk.npcId=partner;}
});
function dialogue(pages,onEnd=null,locked=false){clear();talk=createDialogue(pages,onEnd,locked);talk.npcId=actionPartner;game.dataset.dialogue='';$('story').hidden=false;show();}
function dialog(who,lines){dialogue(lines.map(line=>[who,line]));}
// Continue the reconciliation as one scene. Each existing flag is committed
// only after its own dialogue (and physical animation) completes. There is no
// new save state: old saves resume from the next unmet chapter milestone.
function beginForestAftermath(){
 if(zone!=='forest-sanctum'||forestAftermath||!forestContinuationStep(handled))return false;
 forestAftermath={step:null,route:null,wait:0};forestResume=false;clear();return true;
}
function finishForestAftermath(){forestAftermath=null;forestResume=false;delete game.dataset.forestSequence;clear();}
function updateForestAftermath(dt){
 if(zone!=='forest-sanctum'||cinema!=='off'||document.hidden||debugConfig||graphicsContext.lost||connection||skirmish||battleLoading||statusPanel.open)return 0;
 if(forestResume&&!talk)beginForestAftermath();
 const f=forestAftermath;if(!f||talk)return 0;
 const step=forestContinuationStep(handled);if(!step){finishForestAftermath();return 0;}
 if(!f.step){f.step=step;f.route=null;f.wait=0;game.dataset.forestSequence=step.stage;}
 // Wait for the real woodcutter (including his return from raising the
 // boundary). Slow asset loading may not leave the game permanently locked.
 if(!f.route&&(!stage.forestForesterAtRest?.()||!stage.forestForesterReady?.())){
  f.wait+=dt;if(!stage.forestForesterAtRest?.()||f.wait<8)return 0;
 }
 const walk=(p,u,v,len)=>walkForestLocal('forest-sanctum',p,u,v,len,stage.obstacles);
 if(!f.route)f.route=planForestStoryWalk(hero,step.target,walk);
 if(!f.route){finishForestAftermath();dialogue([['白妙','御神木の近くへ戻って、木こりさんと話しましょう。']],null,true);return 0;}
 let travel=0;
 if(f.route.length){
  const q=f.route[0],dx=q.x-hero.x,dz=q.z-hero.z,d=Math.hypot(dx,dz);
  if(d<.025)f.route.shift();
  else{
   const u=dx/d,v=dz/d;face=[u,v];
   travel=walk(hero,u,v,Math.min(d,dt*1.55));
   if(travel<.0001&&dt>.001){f.route=null;f.wait=0;}
   return travel;
  }
 }
 if(f.route?.length)return travel;
 const partner=step.stage==='woodcutter'?FOREST_WOODCUTTER_MARKER:step.stage==='boundary'?{x:-5,z:1.8}:{x:0,z:-2.1};
 const d=Math.hypot(partner.x-hero.x,partner.z-hero.z)||1;face=[(partner.x-hero.x)/d,(partner.z-hero.z)/d];
 actionPartner=step.stage==='woodcutter'?step.id:null;
 dialogue(step.beat.pages,()=>{
  if(forestAftermath!==f)return;
  handled=advanceForestChapter(handled,step.beat.action);stage.setHandled?.(handled);
  if(step.beat.action==='boundary-renewed')stage.forestBoundaryCue?.('return',reduce);
  if(step.beat.action==='contract'){dialogue(FOREST_REWARD_PAGES,finishForestAftermath,true);return;}
  f.step=null;f.route=null;f.wait=0;
 },true);actionPartner=null;
 return travel;
}
function closeDialog(){const after=talk?.onEnd;forestRitual?.dispose();forestRitual=null;forestVision?.dispose();forestVision=null;forestVisionSince=0;delete game.dataset.forestStoryVision;forestBoundarySince=0;lookMill=false;lookMizuchi=false;talk=null;showWindTeaChoice(false);dialogueClosedAt=performance.now();bondSince=0;$('story').hidden=true;delete game.dataset.dialogue;clear();after?.();}
function show(){
 $('story').scrollTop=0;const [who,line,tag]=talk.pages[talk.i];if(earthCutaway){stage.setStoryConversation?.(true,tag);if(tag==='clay-bell'){earthCutaway.ringAge=0;}if(frameProbe)game.dataset.earthStoryBeat=tag??'talk';}if(tag==='flower-bond')bondSince=performance.now();
 if(tag==='forest-boundary-approach'||tag==='forest-boundary-raise'){stage.forestBoundaryCue?.(tag.endsWith('raise')?'raise':'approach',reduce);forestBoundarySince=performance.now();}else forestBoundarySince=0;
 if(forestVision){forestVision.dispose();forestVision=null;forestVisionSince=0;delete game.dataset.forestStoryVision;}
 if(zone==='forest-sanctum'&&['forest-memory','forest-black-thread','flower-bond','forest-awakening'].includes(tag)){
  const kind=tag==='flower-bond'?'flower-contract':tag;
  forestVision=mountForestStoryVision(scene,kind,stage.height,{tree:{x:0,z:-2.1},forester:FOREST_WOODCUTTER_MARKER,actor:()=>{const model=use3D&&hero3d?.root.visible?hero3d.root:null;return model?{x:model.position.x,y:model.position.y,z:model.position.z,yaw:model.rotation.y}:{x:hero.x,z:hero.z,y:stage.height(hero.x,hero.z),yaw:Math.atan2(...face)};}});
  forestVisionSince=performance.now();if(frameProbe)game.dataset.forestStoryVision=kind;
 }if(tag==='water-harp')music.playWaterHarp();if(tag==='clay-bell'){stage.ringClayBell?.();music.playClayBell();}setRubyText($('speaker'),who);setRubyText($('line'),line);setRubyText($('next'),dialogueHint(talk));setRubyText($('story-hint'),'タップで　'+dialogueHint(talk));showWindTeaChoice(tag==='wind-tea-choice');
}
async function startTea(beat){
 const route=teaPlan(hero);if(!route)return;
 const shot={route,approach:Math.max(TEA_TIMING.approach,route.length/1.8),t:0,ready:false,beat,was3D:use3D};teaAction=shot;
 clear();
 game.dataset.teaMotion='loading';modeButton.disabled=true;
 try{
  if(!use3D)await useDisplay(true);
  if(!use3D)throw Error('No 3D character');
  modeButton.disabled=true;
  await hero3d.prepareTea();
  shot.ready=true;
 }catch{
  teaAction=null;modeButton.disabled=false;game.dataset.teaMotion='unavailable';
  if(!shot.was3D&&use3D)void useDisplay(false);
  finishTea(beat);
 }
}
function finishTea(beat){teaState=beat.next;game.dataset.teaStory=teaState;dialogue(beat.dialogue);}
function action(){
 if(graphicsContext.lost||debugConfig)return;
 if(lakeRooms.active||battleLoading||windEntrance&&!talk||statusPanel.open||earthMovie||earthEmergence||earthSceneFade)return;
 if((teaAction&&teaAction.teaPhase!=='conversing')||connection||skirmish||shrineRetreat||voyage)return;
 if(talk){if(isWindTeaChoice())return;if(forestBoundarySince&&(performance.now()-forestBoundarySince<(reduce?500:1600)||talk.pages[talk.i]?.[2]==='forest-boundary-approach'&&stage.forestForesterAtRest?.()===false||talk.pages[talk.i]?.[2]==='forest-boundary-raise'&&stage.forestBoundaryRaised?.()===false))return;if(earthCutaway?.ringAge!=null)return;if(forestVision&&performance.now()-forestVisionSince<forestVisionDuration(forestVision.kind,reduce)*1000)return;if(talk.pages[talk.i]?.[2]==='flower-bond'&&performance.now()-bondSince<(reduce?650:BOND_SECONDS*1000))return;if(lookMizuchi&&!mizuchiSeen&&talk.i===0){mizuchiSeen=true;mizuchiSince=performance.now();}if(advanceDialogue(talk))show();else closeDialog();return;}
 if(forestAftermath||forestResume||performance.now()-dialogueClosedAt<180)return;
 if(innerSail){const port=innerArrival();if(port)landInnerSail(port);return;}
 const s=actionTarget();
 if(cinema!=='off')return;
 if(s?.id==='shore-dock'){beginInnerSail(innerMooring);return;}
 actionPartner=s?.id??null;try{
 // Before any inn is available, the people at Sawane offer the same
 // bounded meal so an exhausted, penniless first-time traveller can recover.
 if(zone==='valley'&&!lastInn&&openingStory&&gateStory==='helped'&&['heard','examined'].includes(teaState)&&['host','farmer'].includes(s?.id)){
  const patches=innReliefPatches(0,activeFieldParty(),equipment);
  if(Object.keys(patches).length){applyPartyPatches(patches);dialog(s.id==='host'?'おばあさん':'おじいさん',['お腹も空いたじゃろう。これを食べていきなさい。','体力と技が半分まで回復した。']);return;}
 }
 if(zone==='valley'&&openingStory&&gateStory==='helped'){const lines=sawaneReturnDialogue(s?.id,npcNarrative());if(lines){dialog(s.id==='farmer'?'おじいさん':'おばあさん',lines);return;}}
 const tea=openingStory&&gateStory==='helped'&&teaBeat(s?.id,teaState);
 if(tea){
  if(s.id==='tea'){void startTea(tea);return;}
  teaState=tea.next;game.dataset.teaStory=teaState;
  const prop=s.id==='tea'?TEA:s.id==='trail-stone'?TRAIL_STONE:null;
  if(prop){const d=Math.hypot(prop.x-hero.x,prop.z-hero.z)||1;face=[(prop.x-hero.x)/d,(prop.z-hero.z)/d];}
  dialogue(tea.dialogue);return;
 }
 if(['bridge-village','windfield','world'].includes(zone)&&s?.id==='wind-bridge-keeper'&&windChapterStage(windProgress())==='return-to-guard'){
  dialogue(WIND_GUARD_PAGES,()=>{windStoryFlags=advanceWindChapter(windProgress(),'permit').flags;stage.setWindPermit?.(true);},true);return;
 }
 if(zone==='bridge-village'&&s?.id==='wind-bridge-keeper'&&(windStoryFlags&WIND_FLAGS.permit)){dialog('橋守',['どうかお気をつけて。橋の向こうは村の東側です。']);return;}
 if(((zone==='world'||zone==='windfield')&&s?.id==='wind-dock'||zone==='world'&&s?.id==='forest-dock')&&(windStoryFlags&WIND_FLAGS.bond)){
  const port=s.id==='wind-dock'?INNER_PORTS.wind:INNER_PORTS.forest;
  if(!beginInnerSail(port))dialog('緋月',['今は船に乗れない。']);return;
 }
 if(zone==='bridge-village'&&s?.id==='bridge-cloth-woman'&&windChapterStage(windProgress())==='hear-clue'){
  dialogue(windCluePages,()=>{windStoryFlags=advanceWindChapter(windProgress(),'hear-clue').flags;},true);return;
 }
 if(zone==='bridge-village'&&s?.id==='wind-traveler'){dialogue(windRoadDialogue(s.id,npcNarrative()),()=>{handled=[...new Set([...handled,FOREST_WARAJI.rumor])];},true);return;}
 if(forestLocalZone(zone)&&s){if(zone==='forest-sanctum'&&forestContinuationStep(handled)&&['forest-sacred-observe',FOREST_WOODCUTTER_MARKER.id,'forest-boundary-renew'].includes(s.id)&&beginForestAftermath())return;if(s.id===FOREST_WOODCUTTER_MARKER.id&&!stage.forestForesterReady?.())return;const beat=forestLocalStory(s.id,handled);if(beat){
  dialogue(beat.pages,()=>{
   if(beat.flag&&!handled.includes(beat.flag))handled=[...handled,beat.flag];
   if(beat.action==='confront'){const event=forestConfrontation(handled);if(event)startCombat(event);}
   else if(beat.action==='woodcutter-agreement'||beat.action==='boundary-renewed'){handled=advanceForestChapter(handled,beat.action);stage.setHandled?.(handled);if(beat.action==='boundary-renewed')stage.forestBoundaryCue?.('return',reduce);}
   else if(beat.action==='contract'){handled=advanceForestChapter(handled,'contract');stage.setHandled?.(handled);dialogue(FOREST_REWARD_PAGES,null,true);}
  },true);return;}}
 if(zone==='woodwork-village'&&s?.id===ENISHI_HERMIT.id&&enishiHermitPresent(handled)){
  const known=enishiLearned(handled);
  dialogue(known?ENISHI_REPEAT_PAGES:ENISHI_TEACH_PAGES,()=>{if(!known){handled=learnEnishi(handled);stage.setHandled?.(handled);}},true);return;
 }
 if(zone==='woodwork-village'&&s?.id==='woodwork-forester'){const testimony=forestVillageTestimony(handled);if(testimony){dialogue(testimony.pages,()=>{handled=advanceForestChapter(handled,'woodcutter-testimony');stage.setHandled?.(handled);},true);return;}if(handled.includes(FOREST_CONTRACT_FLAG))dialogue(windRoadDialogue(s.id,npcNarrative()));else if(handled.includes('woodwork-intro'))dialog('木こり',['森へ行くなら気をつけるんじゃよ。']);else dialogue(windRoadDialogue(s.id,npcNarrative()),()=>{handled=[...new Set([...handled,'woodwork-intro'])];},true);return;}
 if(zone==='east-port'&&s?.id==='east-port-sailor'&&(windStoryFlags&WIND_FLAGS.bond)&&!fuujinLearned(handled)){
  dialogue([['船乗り','船で海を渡ると海の妖が現れるんだ。あいつらには刀が届かない。'],['船乗り','そんな妖と戦うのに便利な剣技を授けてくれる仙人様がいるらしいよ。そこへも船に乗っていくんだけどね。'],['船乗り','それまでに遭遇したら、術か白妙様の式神で戦うしかないね。'],['船乗り','仙人様の庵かい？ ここまで来る間、風鳴き峠の北側の浜近くに小さな庵が見えただろう。あそこにお住まいだよ。'],...windRoadDialogue(s.id,npcNarrative())]);return;
 }
 if((zone==='windfield'||zone==='world'||zone==='bridge-village'||zone==='east-port'||zone==='woodwork-village')&&s){const pages=windRoadDialogue(s.id,npcNarrative());if(pages){dialogue(pages);return;}}
 if((zone==='windfield'||zone==='world'||zone==='bridge-village'||zone==='east-port'||zone==='woodwork-village')&&s&&WIND_INSPECT_PAGES[s.id]){dialog('緋月',WIND_INSPECT_PAGES[s.id]);return;}
 if(s?.hiddenLoot){dialog('緋月',[obtainLoot(s.id)]);return;}
 if(s?.id==='garden-crop'){dialog('緋月',s.lines);return;}
 if(s?.id==='farmer'){
  if(!openingStory){dialog('おじいさん',[opened?'水が通ったな。ありがとよ。':'沢の水を下の田にも回しとるんだ。']);return;}
  if(gateStory==='helped'){
   if(!thanked){thanked=true;const beat=sluiceBeat('asked');dialog(beat.who,beat.lines);}
   else dialog('おじいさん',['そこの縁側で休んでいくといい。','山裾の沢を渡り、海の方へ少し下ると、大きな苔むした石がある。','そこから沢をさかのぼると、水面に知らぬ人影が映るそうだ。']);
   return;
  }
  if(gateStory==='asked'){dialog('おじいさん',['板はそっちだ。持ち上げてくれるかい。']);return;}
  const beat=sluiceBeat('unmet');gateStory=beat.next;game.dataset.gateStory=gateStory;
  dialog(beat.who,beat.lines);return;
 }
 if(s?.id==='help-gate'){
  const dx=SLUICE.x+.55-hero.x,dz=SLUICE.z-hero.z,dist=Math.hypot(dx,dz)||1;face=[dx/dist,dz/dist];
  opened=true;gateStory='helped';game.dataset.gateStory=gateStory;game.dataset.sluice='open';
  if(openingStory&&dist<2.15)gateCutUntil=performance.now()+2100;
  if(openingStory&&nearestTalk(hero,stage.castPositions)?.id==='farmer'){
   thanked=true;const beat=sluiceBeat('asked');dialog(beat.who,beat.lines);talk.npcId='farmer';
  }else dialog('緋月',['板が上がった。下の田へ水が流れていく。']);
  return;
 }
 if((isEarthZone(zone)||zone==='world'&&s?.id==='earth-crack')&&s){
  if(CLAY_CACHES.some(c=>c.id===s.id)){
   dialog('緋月',[obtainLoot(s.id)]);return;
  }
  const pages=earthPages(s.id,earthResolved,false,earthBell);
  if(pages.length){
   const brief=zone==='earth'&&!earthResolved&&EARTH_BRIEFING_IDS.includes(s.id);
   dialogue(pages,()=>{if(s.id==='clay-trace')earthTrace=true;if(brief)earthBriefed=true;},brief);return;
  }
 }
 if(s?.id==='island-mirror'){const route=mirrorJourney('island',mizuchiResolved);if(route)travelOldRoad(route);return;}
 if(s?.id==='tenyo-shirotae'){
  if(windChapterStage(windProgress())==='visit-shrine'){
   const pages=windRecruitPages(windProgress());
   dialogue(pages,()=>{
    windStoryFlags=advanceWindChapter(windProgress(),'recruit').flags;shirotaeFlags|=SHIROTAE_FLAGS.met;
    shirotaeProgress=createShirotaeProgress();equipment=ensureStarterGear(equipment,'shirotae');syncPartyRig();
    dialog('緋月',['白妙が仲間になった！']);
   },true);return;
  }
  const beat=shirotaeBeat({shirotaeFlags,stoneSeen,mizuchiResolved,farStoneSeen});
  if(!beat)return;
  if(beat.stage==='reunion')stage.shirotae?.greet();
  const dx=SHIROTAE_POSITION.x-hero.x,dz=SHIROTAE_POSITION.z-hero.z,dist=Math.hypot(dx,dz)||1;face=[dx/dist,dz/dist];
  dialogue(beat.pages,()=>{shirotaeFlags=beat.flags;},true);return;
 }
 if(s?.id==='tenyo-kyubi'){
  const beat=kyubiConversation(handled,hasShirotae());if(!beat||!stage.kyubiPresent?.())return;
  if(beat.first)stage.kyubi.greet();
  const dx=KYUBI_POSITION.x-hero.x,dz=KYUBI_POSITION.z-hero.z,d=Math.hypot(dx,dz)||1;face=[dx/d,dz/d];
  dialogue(beat.pages,()=>{
   const r=settleKyubiRewards(handled,hasShirotae(),combatVitals,equipment);handled=r.handled;combatVitals=r.vitals;equipment=r.equipment;stage.setHandled?.(handled);
   dialogue(r.notices);talk.npcId='tenyo-kyubi';
  },true);return;
 }
 if(s?.id==='tenyo-mirror'){
  dialogue([['緋月','水上門を通って、大陸に戻ろう。']],()=>travelOldRoad(mirrorJourney('tenyo',mizuchiResolved)),true);return;
 }
 if(s?.id==='island-tunnel'){travelOldRoad({map:'island',position:s.destination,forward:s.face,caption:s.title});return;}
 if(s?.id==='island-landmark'){dialog('緋月',[s.text]);return;}

 if(s?.id==='wind-stone'||s?.id==='overlook'){dialogue(hanagasuminoShot(zone));return;}
 if(s?.id==='petal-stone'){stoneSeen=true;game.dataset.petal='found';dialog('緋月',(teaState==='examined'?['花びらが二枚……谷で見た印と同じだ。','小さな方だけ、先が欠けてる。偶然じゃなさそう。']:['花びらが二枚……自然についた傷には見えない。','小さな方だけ、先が欠けてる。覚えておこう。']));return;}
 const resident=zone==='lake'?residentTalk(s?.id,mizuchiResolved):null;
 if(resident){dialog(resident.who,resident.lines);return;}
 if(s?.id==='hamlet'){
  const party=activeFieldParty(),patches={};
  for(const member of party){const rested=villagerRelief(money,member.vitals,equippedActor(member.base,equipment,member.id));if(rested!==member.vitals)patches[member.id]={hp:rested.hp,mp:rested.mp};}
  const shared=Object.keys(patches).length>0;applyPartyPatches(patches);
  const beat=lakeClueBeat('hamlet',lakeClues,{shared,stoneSeen,restored:mizuchiResolved});lakeClues=beat.next;
  dialog(beat.who,beat.lines);return;
 }
 if(s?.id==='mizuchi-pool'){
  lookMizuchi=true;
  const dx=MIZUCHI_POOL.x-hero.x,dz=MIZUCHI_POOL.z-hero.z,d=Math.hypot(dx,dz)||1;face=[dx/d,dz/d];
  if(mizuchiResolved){dialogue(afterBondPages());return;}
  if(mizuchiSeen){
   dialogue(challengePages(),()=>startCombat({id:MIZUCHI_BOSS,zone:'lake',enemy:'mizuchi',x:MIZUCHI_POOL.x-.2,z:MIZUCHI_POOL.z+1.85,center:MIZUCHI_POOL,minGap:6.25,repeatable:false}),true);
  }else dialogue(mizuchiBeat(false,Boolean(lakeClues&1)));
  return;
 }
 if(s?.id==='boat-cross'||s?.id==='boat-return'){
  const returning=s.id==='boat-return';
  hero3d?.prepareRow().catch(error=>console.warn('Rowing preparation:',error));
  dialogue([['緋月',returning?'舟で村へ戻ろう。':'舟を借りて、湖の向こうへ渡ろう。']],()=>{
   const p=hasShirotae()?partyTrail.position(1):null;
   voyage={returning,start:{...hero},elapsed:0,passengerStart:p?{...p,y:battleFloor(p.x,p.z)}:null};arrivalCaption.hide();clear();
  },true);return;
 }
 if(s?.id==='far-trace'){
  dialogue(farStoneSeen?[['緋月','二人の旅は、山の向こうへ続いている。']]:TRACE_PAGES,()=>{farStoneSeen=true;clear();},true);return;
 }
 if(s?.id==='pier-boat'){dialog('緋月',mizuchiResolved?['水が戻って、舟が桟橋のそばに浮かんでる。']:['舟がずいぶん下にある。杭の濡れ跡は、もっと上なのに。','ここからは乗れそうにない。']);return;}
 if(s?.id==='upstream'){
  const beat=lakeClueBeat('upstream',lakeClues,{restored:mizuchiResolved});lakeClues=beat.next;
  lookMill=true;dialog(beat.who,beat.lines);return;
 }
 if(s?.id==='water'){dialog('緋月',['沢の水が、下の田へ流れていく。']);return;}
 if(s?.id==='mirror'&&mizuchiResolved){dialogue([['緋月','水鏡に光が戻ってる。天妖の社へ戻ろう。']],()=>travelOldRoad(mirrorJourney('valley',true)),true);return;}
 if(s?.id==='mirror')dialog('緋月',openingPick?['さっきの光は、もう消えてる。','……沢の方から水の音がする。']:['……ここは、どこ？','水の音がする。']);
 else if(s?.id==='host')dialog('おばあさん',opened?['水が通ったね。手伝ってくれたんかい。','ちょうどお茶を淹れたところだよ。そこの縁側にお掛け。'] : ['おや、見ない顔だね。沢の方にうちの人がいるはずだけど、会わなかったかい？']);
 }finally{actionPartner=null;}
}
let last='',hero3d=null,use3D=false,data=null,loading=false;
const modeButton=$('hero-display');
const loadSprites=async()=>Object.fromEntries(await Promise.all(Object.entries(C2_FILES).map(async ([k,file])=>{
 const im=new Image();im.src=`./assets/${file}`;await im.decode();
 if(im.naturalHeight!==1152||im.naturalWidth!==(k==='stand'?96:768))throw Error('C2 atlas dimensions');return [k,im];
})));
async function useDisplay(want3d){
 if(loading)return;
 loading=true;modeButton.disabled=true;
 try{
  if(want3d&&!hero3d){
   const promise=initial3d??loadHizuki3D(renderer.isSoftware,keepLegacyEyes);
   initial3d=null;hero3d=await promise;
   if(!hero3d)throw Error('No C2 field mesh');
   hero3d.root.rotation.y=Math.atan2(...face);
   scene.add(hero3d.root);
  }
  if(!want3d&&!data)data=await loadSprites();
  use3D=want3d;
 } catch(error){
  if(!data)data=await loadSprites();
  use3D=false;
  modeButton.title='緋月の3Dを読み込めなかったため、画像に戻しました';
 }finally{
  loading=false;modeButton.disabled=false;
 }
 actor.visible=!use3D;
 if(hero3d)hero3d.root.visible=use3D;
 modeButton.textContent=use3D?'緋月 3D':'緋月 2D';
 modeButton.setAttribute('aria-pressed',String(use3D));
 modeButton.setAttribute('aria-label',use3D?'緋月を画像表示に切り替え':'緋月を3D表示に切り替え');
 game.dataset.hero=use3D?'3d':'2d';
 if(frameProbe)game.dataset.eyePaint=use3D&&hero3d.root.userData.eyePaint?'source':'baked';
 if(frameProbe){frameProbe.length=0;delete game.dataset.medianFrame;delete game.dataset.p90Frame;}
}
await useDisplay(heroDefault==='3d').catch(e=>{$('status').textContent='緋月の素材を読み込めませんでした。再読み込みしてください。';showOpeningStatus('緋月の素材を読み込めませんでした。ページを再読み込みしてください。');throw e;});

const valleyLook=scene.userData;
game.dataset.nature=naturePreview||sawaneScenery?natureMode:
 valleyLook.sawaneGarden?'sawane-garden':valleyLook.sawaneBunds?'sawane-bunds':
 valleyLook.sawaneFarm?'sawane-farm':valleyLook.sawaneGround?'sawane-ground':
 valleyLook.sawaneStyle?'sawane-style':valleyLook.sawaneHarmony?'sawane-harmony':
 valleyLook.sawaneComposed?'sawane-composed':valleyLook.sawanePainted?'sawane-painted':'original';
screen.dataset.camera='fixed';game.dataset.variant='ink';loadRegion();
$('status').hidden=true;game.dataset.ready='true';game.dataset.elders=elderVersion;game.dataset.atmosphere=atmosphere?'on':'off';
// Drain only after the remaining module initializers have finished.
queueMicrotask(()=>openingLaunch.flush());
if(tenyoPreview){const recruitQA=frameProbe&&launchParams.get('windStory')==='1';applyCheckpoint({zone:'tenyo',...(recruitQA?{x:SHIROTAE_POSITION.x,z:SHIROTAE_POSITION.z+.9,face:[0,-1]}:SHRINE_START),gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,handled:['mizuchi-boss'],...(recruitQA?{earthSeen:true,earthResolved:true,earthBell:true,earthBriefed:true,lakeCrossed:true,windFlags:1,handled:['mizuchi-boss','earth-guardian']}: {})});endOpening();}
if(earthPreview){
 const healed=earthPreview.endsWith('healed'),movie=earthPreview==='earth-repair',bond=earthPreview==='earth-bond',cave=movie||bond||earthPreview.startsWith('earth-cave'),world=earthPreview.startsWith('earth-field')||earthPreview==='earth-mine';
 const point=world?(earthPreview==='earth-mine'?{x:38,z:-12.0}:EARTH_WORLD_CRACK):healed?EARTH_CRACK_LOOK:cave?({'earth-cave-fork':{x:0,z:18.75},'earth-cave-spring':{x:10,z:7.1},'earth-cave-mine':{x:-13.7,z:12},'earth-cave-guardian':{x:0,z:-14.60},'earth-cave-empty':{x:0,z:-15.0},'earth-bond':GUARDIAN_LOOK,'earth-repair':GUARDIAN_LOOK}[earthPreview]??CLAY_START):({'earth-story':{x:1.7,z:-3.75},'earth-kilns':{x:5.9,z:-7.0}}[earthPreview]??EARTH_START);
 applyCheckpoint({zone:world?'world':cave?'clay':'earth',...point,face:world&&earthPreview!=='earth-mine'?[1,0]:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,farStoneSeen:true,earthSeen:healed||movie||bond,earthResolved:healed,earthBell:healed||movie,earthBriefed:healed||movie||bond||earthPreview==='earth-cave-guardian',heart:150,money:100,handled:healed||movie||bond?['mizuchi-boss',EARTH_BOSS]:['mizuchi-boss']});
 endOpening();
 if(movie){earthAwake=true;beginEarthRepair();}
 if(bond){earthAwake=true;dialogue(EARTH_AFTER_BATTLE_PAGES,beginEarthCutaway,true);}
}
if(boatPreview){
 const q=launchParams,joined=frameProbe&&q.get('windStory')==='3',returning=Boolean(joined&&q.get('return')==='1');
 applyCheckpoint({zone:'lake',...(returning?FAR_LOOK:WEST_DOCK),face:[returning?-1:1,0],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,handled:['mizuchi-boss'],...(joined?{earthSeen:true,earthResolved:true,earthBell:true,earthBriefed:true,lakeCrossed:true,windFlags:3,shirotaeProgress:createShirotaeProgress(),handled:['mizuchi-boss','earth-guardian']}: {})});endOpening();
}
let debugArenaPlan=null;
function renderDebugStats(state=null){
 if(!debugConfig)return;
 const v=debugLiveStats(debugConfig,state),e=v.enemy,h=v.hero,vitals=v.vitals;
 $('debug-live').textContent='緋月 '+h.level+'段　'+PARAMETER_NAMES.hp+' '+vitals.hp+'/'+h.hp+'　技 '+vitals.mp+'/'+h.mp;
 $('debug-live-detail').textContent='敵：'+e.name+'　'+PARAMETER_NAMES.hp+' '+v.enemyHP+'/'+e.hp+'　技 '+v.enemyMP+'/'+e.mp+'／'+parameterText(e,['atk','def','speed','spellPower'],'／')+'／行動 '+(v.enemyAction||'－')+'　緋月：'+parameterText(h,['atk','def','speed','spellPower'],'／')+'　獲得する心 '+v.heartGain+'・'+v.moneyGain+'両　条件：'+DEBUG_ROLLS[debugConfig.roll];
}
function prepareDebugBattle(){
 const v=debugBattleStats(debugConfig);
 const qaSea=debugConfig.zone==='sea',seaDebug=qaSea?debugBattleArena(debugConfig.enemy,null):null;
 const qaParty=qaSea||debugConfig.party===true||debugConfig.enemy==='forestWrath',qaWind=debugConfig.zone==='windfield',qaForest=Boolean(FOREST_ENEMY_DEFS[debugConfig.enemy])||debugConfig.enemy==='forestWrath',qaStatus=qaEntry&&launchParams.get('statusQA')==='1';
 const qaTengu=debugConfig.enemy==='tengu',qaPinwheel=(qaParty||qaTengu)&&launchParams.get('whiteGear')==='windPinwheel';
 // Explicit isolated debug loadouts only, for comparing the same boss/rank.
 const qaHeroGear=qaTengu&&['earthBlade','windCutter','tachi'].includes(launchParams.get('heroGear'))?launchParams.get('heroGear'):null;
 let qaEquipment=qaPinwheel||qaHeroGear?{...equipmentEmpty(),bag:{...(qaPinwheel?{windPinwheel:1}:{}),...(qaHeroGear?{[qaHeroGear]:1}:{})}}:undefined;
 if(qaPinwheel)qaEquipment=selectEquipment(qaEquipment,'weapon','windPinwheel','shirotae');
 if(qaHeroGear)qaEquipment=selectEquipment(qaEquipment,'weapon',qaHeroGear,'hizuki');
 if(qaEntry&&launchParams.get('tsukumo')==='1'){
  qaEquipment=qaEquipment??equipmentEmpty();
  for(const [slot,id] of Object.entries(TSUKUMO_PARTS)){qaEquipment={...qaEquipment,bag:{...qaEquipment.bag,[id]:1}};qaEquipment=selectEquipment(qaEquipment,slot,id);}
 }
 const tenguPoint=qaTengu?toContinuousWorld(windBridgePoint(WIND_TENGU_TRIGGER-.55)):null;
 const point=seaDebug?.at??tenguPoint??(debugConfig.enemy==='forestWrath'?{x:0,z:5.6}:debugConfig.zone==='field'?FIELD_SPAWN:debugConfig.zone==='world'?OVERLAND_START:debugConfig.zone==='lake'?MIZUCHI_LOOK:qaWind?toContinuousWorld(WIND_START):CLAY_START);
 applyCheckpoint({zone:qaTengu||qaWind||qaSea?'world':debugConfig.zone,...point,...(qaSea?{innerSail:seaDebug?.boat}:{}),face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:debugConfig.zone!=='lake',lakeCrossed:debugConfig.zone==='clay'||qaWind||qaForest,heart:v.heart,money:100,...(qaEquipment?{equipment:qaEquipment}:{}),combatVitals:{hp:v.hero.hp,mp:v.hero.mp,items:3,inventory:{bag:{},held:{hizuki:{dumpling:3,herb:1,medicine:1,spiritWater:1,guardCharm:1,...(qaStatus?{antidote:1}:{})},shirotae:qaParty||qaTengu?{dumpling:2,spiritWater:1,...(qaStatus?{purifyingMedicine:1}:{})}:{},ainagi:{}}}},...(qaTengu?{windFlags:7,shirotaeProgress:{heart:116,hp:shirotaeGrowth(116).hp,mp:shirotaeGrowth(116).mp},earthSeen:true,earthBell:true,earthBriefed:true,earthResolved:true,lakeCrossed:true,mizuchiResolved:true,handled:['mizuchi-boss','earth-guardian']}:qaParty?{windFlags:qaSea||qaForest?31:qaWind?7:3,shirotaeProgress:qaStatus?{heart:116,hp:shirotaeGrowth(116).hp,mp:shirotaeGrowth(116).mp}:frameProbe?{...createShirotaeProgress(),hp:19,mp:22}:createShirotaeProgress(),earthSeen:true,earthBell:true,earthBriefed:true,earthResolved:true,lakeCrossed:true,mizuchiResolved:true,handled:['mizuchi-boss','earth-guardian']}:qaWind?{earthSeen:true,earthBell:true,earthBriefed:true,earthResolved:true,lakeCrossed:true,mizuchiResolved:true,handled:['mizuchi-boss','earth-guardian']}: {})});
 if(qaEntry&&launchParams.get('awakeningQA')==='1')handled=[...new Set([...handled,FOREST_CONTRACT_FLAG])];
 if(!debugArenaPlan){
  const id=debugConfig.enemy;
  if(qaSea)debugArenaPlan=seaDebug;
  else if(qaWind){
   const shift=(x,z)=>toContinuousWorld({x,z});
   const translateIndex=index=>index?{blocks(ox,oz,x,z,r){const a=shift(ox,oz),b=shift(x,z);return index.blocks(a.x,a.z,b.x,b.z,r);}}:undefined;
   const atlasStage={height:(x,z)=>{const p=shift(x,z);return stage.height(p.x,p.z);},obstacles:translateIndex(stage.obstacles),spawnObstacles:translateIndex(stage.spawnObstacles),waterObstacles:stage.waterObstacles&&translateIndex(stage.waterObstacles),seaY:stage.seaY};
   const plan=debugBattleArena(id,atlasStage,debugConfig.second);
   debugArenaPlan=plan&&{...plan,at:toContinuousWorld(plan.at),event:{...toContinuousWorld(plan.event),zone:'world',enemies:plan.event.enemies?.map(e=>toContinuousWorld(e))}};
  }else debugArenaPlan=debugBattleArena(id,stage,debugConfig.second);
  if(debugArenaPlan){
   const {event,face:[u,v]}=debugArenaPlan;
   const second=debugConfig.second;
   if(!event.enemies&&Object.hasOwn(ENEMIES,second)&&!ENEMIES[second].boss&&!ENEMIES[id].boss){
    // Debug only: two footprints on the open foothill trail, outside the canopy.
    const field=debugConfig.zone==='field';
    if(field){debugArenaPlan.at={x:-2,z:2};debugArenaPlan.face=[1,0];}
    const half=(encounterRadius(id)+encounterRadius(second)+.26)/2;
    const enemies=[id,second].map((enemy,i)=>{
     const side=i?-half:half;
     return field?{enemy,x:1.65+(i?-.42:.42),z:2+side}:{enemy,x:event.x+v*side,z:event.z-u*side};
    });
    const height=stage.height,walkable=field?fieldWalkable:zone==='clay'?(x,z,r)=>earthWalkable('clay',x,z,r):zone==='world'?(x,z,r)=>continuousWalkable(x,z,r,lakeCrossed,earthResolved):null;
    if(walkable&&enemies.every(e=>clearEncounterFootprint(e,{height,walkable,obstacles:stage.obstacles,spawnObstacles:stage.spawnObstacles,radius:encounterRadius(e.enemy),slope:.36})))Object.assign(event,enemies[0],{enemies});
    else debugArenaPlan=null;
   }
  }
 }
 endOpening();
 $('debug-hud').hidden=false;$('debug-back').href=debugMenuURL(debugConfig);$('debug-retry').href=debugGameURL(debugConfig,qaEntry?'qa.html':'index.html');
 $('debug-launch').hidden=false;
 const button=$('debug-launch-button');
 if(!debugArenaPlan){$('debug-launch-note').textContent='このマップに安全な戦闘位置が見つかりません。検査メニューへ戻ってください。';button.disabled=true;return;}
 hero.x=debugArenaPlan.at.x;hero.z=debugArenaPlan.at.z;face=[...debugArenaPlan.face];first=true;arrivalCaption.hide();
 renderDebugStats();$('debug-launch-note').textContent=v.enemy.name+(debugConfig.second?'、'+ENEMIES[debugConfig.second].name:'')+'との戦闘を検査します。';
 button.textContent='戦闘検査を開始';button.disabled=false;button.onclick=launchDebugBattle;
}
function launchDebugBattle(){
 if(!debugArenaPlan||battleLoading||skirmish)return;
 $('debug-launch').hidden=true;$('debug-launch-button').disabled=true;startCombat(debugArenaPlan.event);
}
function showDebugRestart(){
 $('debug-launch').hidden=false;$('debug-launch-note').textContent='戦闘検査終了。セーブデータは変更されません。';
 const button=$('debug-launch-button');button.disabled=false;button.textContent='同じ条件で再戦';button.onclick=()=>{prepareDebugBattle();launchDebugBattle();};
}
if(exploreDebug){
 $('exploration-debug-hud').hidden=false;
 if(!tenyoPreview&&!boatPreview&&!earthPreview&&!debugConfig&&launchParams.get('exploreStart')==='world'){
  applyCheckpoint({zone:'world',...OVERLAND_START,face:[-.36,-.933],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true});endOpening();
 }
 const windDebug=launchParams.get('exploreStart');
 if(!tenyoPreview&&!boatPreview&&!earthPreview&&!debugConfig&&['westwind','windseam','earthland','windfield','windbridge','windisland','windcape','windtea','windmonument','winddosojin','winddosojinisland','bridgevillage','bridgehorizon','world-bridgehorizon','bridgevillage-south','bridgevillage-north','eastport','eastport-gate','eastport-dock','eastport-plaza','eastport-shrine','eastport-shrine-top','forest-west','forest-falls','forest-sacred','forest-junction','forest-east','forest-coast-north','forest-coast-shelf','forest-waraji'].includes(windDebug)){
  const roadPreview={'forest-waraji':toContinuousWorld({x:288.25,z:54.05}),'forest-coast-north':toContinuousWorld({x:265,z:44.5}),'forest-coast-shelf':toContinuousWorld({x:299,z:74.5}),'forest-west':toContinuousWorld(INNER_PORTS.forest.land),'forest-falls':toContinuousWorld(FOREST_SITES.falls),'forest-sacred':toContinuousWorld(FOREST_SITES.clearing),'forest-junction':toContinuousWorld(FOREST_SITES.junction),'forest-east':toContinuousWorld(FOREST_SITES.eastPort),'eastport':EAST_PORT_GATE.inside,'eastport-gate':EAST_PORT_GATE.back,'eastport-dock':toContinuousWorld(INNER_PORTS.wind.board),'eastport-plaza':EAST_PORT.plaza,'eastport-shrine':{x:223.35,z:47.25},'eastport-shrine-top':EAST_PORT_SHRINE.approach,'bridgehorizon':{x:(WIND_BRIDGE.a.x+WIND_BRIDGE.b.x)/2,z:(WIND_BRIDGE.a.z+WIND_BRIDGE.b.z)/2},'world-bridgehorizon':toContinuousWorld({x:(WIND_BRIDGE.a.x+WIND_BRIDGE.b.x)/2,z:(WIND_BRIDGE.a.z+WIND_BRIDGE.b.z)/2}),'bridgevillage':{x:186.6,z:118.2},'bridgevillage-south':VILLAGE_GATES.southReturn,'bridgevillage-north':VILLAGE_GATES.northInside,'windcape':{x:181.1,z:154.7},'windtea':VILLAGE_GATES.southReturn,'windmonument':{x:189.5,z:109.1},'winddosojin':WIND_DOSOJIN[0].approach,'winddosojinisland':WIND_DOSOJIN[1].approach}[windDebug];
  const qaDoor=frameProbe&&['bridgevillage','eastport'].includes(windDebug)?roomExteriorPoint(windDebug==='eastport'?'east-port':'bridge-village',launchParams.get('roomDoor')):null;
  const qaWindFlags=windDebug.startsWith('forest-')?31:frameProbe&&Number(launchParams.get('windStory'))||0;
  const qaNpc=frameProbe&&windDebug==='bridgevillage'?launchParams.get('npc'):null;
  const qaNear=qaNpc==='cloth'?{x:190.2,z:120.35}:qaNpc==='keeper'?{x:192.1,z:111.25}:qaNpc==='traveler'?{x:189.4,z:124.46}:null;
  const p=qaDoor??qaNear??roadPreview??(windDebug==='westwind'?EARTH_NEXT_RETURN:windDebug==='windseam'?WIND_JOIN_START:windDebug==='earthland'?WIND_LOCAL_BACK:windDebug==='windbridge'?VILLAGE_GATES.northReturn:windDebug==='windisland'?EAST_PORT_GATE.back:WIND_START);
  applyCheckpoint({zone:['eastport','eastport-plaza','eastport-shrine','eastport-shrine-top'].includes(windDebug)?'east-port':windDebug==='bridgevillage'||windDebug==='bridgevillage-north'||windDebug==='windmonument'?'bridge-village':(windDebug==='westwind'||windDebug==='world-bridgehorizon'||windDebug==='eastport-dock'||windDebug.startsWith('forest-'))?'world':windDebug==='earthland'?'earthland':'windfield',...p,face:qaNear?[0,-1]:(windDebug==='earthland'||windDebug.startsWith('winddosojin'))?[0,-1]:windDebug==='windcape'?[0,-1]:windDebug==='windmonument'?[-1,0]:windDebug==='windtea'?[.8,-.6]:[1,0],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,earthSeen:true,earthResolved:true,earthBell:true,earthBriefed:true,handled:['mizuchi-boss','earth-guardian'],heart:qaEntry&&windDebug==='forest-waraji'&&launchParams.get('rank')==='50'?debugBattleStats({enemy:'warajiSpirit',rank:50,promotion:false}).heart:150,money:100,...(windDebug.startsWith('forest-')?{innerVesselDock:'forest'}:{}),...([1,3,7,15,31].includes(qaWindFlags)?{windFlags:qaWindFlags,...(qaWindFlags&2?{shirotaeProgress:createShirotaeProgress()}: {}),...(qaWindFlags&8?{handled:['mizuchi-boss','earth-guardian','wind-tengu',...(qaEntry&&windDebug==='forest-waraji'&&launchParams.get('heard')==='1'?[FOREST_WARAJI.rumor]:[])]}: {})}:{})});endOpening();
 }
}
if(debugConfig)prepareDebugBattle();
function frame(now){
 const elapsed=now-prev,dt=Math.min(.133,elapsed/1000);prev=now;
 if(perfHUD&&renderer.info)renderer.info.reset();
 if(graphicsContext.lost){
  perfHUD?.setVisible(false);
  updateFieldCompass(zone,false);clear();skirmish?.clock(now,'cinematicPause');sound.silence();game.dataset.graphicsContext='lost';requestAnimationFrame(frame);return;
 }
 if(graphicsContext.takeRestored()){
  actorShadowTrial?.release();
  windPacer.reset();
  clear();skirmish?.clock(now,'cinematicPause');drawSize=null;resize();delete game.dataset.graphicsContext;
 }

 if(lakeRooms.active){sound.silence();perfHUD?.setVisible(false);partyRig?.resetMotion?.();updateFieldCompass(zone,false);requestAnimationFrame(frame);return;}
 if(earthMovie){perfHUD?.setVisible(false);updateFieldCompass(zone,false);sound.silence();playEarthRepair(dt,now);requestAnimationFrame(frame);return;}
 if(cinema==='waiting'){perfHUD?.setVisible(false);if(actorShadowTrial?.uniforms.actorCastDepth.value)actorShadowTrial.release();updateFieldCompass(zone,false);music.select(sceneMusic(cinema,false,zone));renderTitle(now,dt);requestAnimationFrame(frame);return;}
 updateConnection(now,dt);
 if(earthCutaway?.ringAge!=null&&talk&&!earthSceneFade&&!document.hidden){earthCutaway.ringAge+=dt;if(earthCutaway.ringAge>=EARTH_BELL_RING_SECONDS){earthCutaway.ringAge=null;closeDialog();}}
 updateEarthSceneFade(dt);
 stepEarthEmergence(dt);
 if(enableRandomEncounters&&!battleWarm&&hero3d&&cinema==='off'&&(zone==='world'||zone==='windfield'||zone==='field'||zone==='clay'||zone==='forest-dungeon'||(zone==='valley'&&['heard','examined'].includes(teaState)))&&now>=encounterDelay){
  void warmBattle().catch(()=>{encounterDelay=performance.now()+3000;});
 }
 if(skirmish)advanceCombat({type:'tick'},now);
 const score=sceneMusic(cinema,skirmish?.state.mode??false,zone,Boolean(skirmish?.state.boss),Boolean(skirmish?.promoted),skirmish?.state.exitResult);
 music.select(score,score==='victory'||score==='promotion'?sceneMusic(cinema,false,zone):null);
 suspendButton.disabled=!canUseMenu();statusButton.disabled=!canInspect();
 if(frameProbe){
  frameProbe.push(elapsed);
  if(frameProbe.length>=48){
   const sorted=frameProbe.slice(4).sort((a,b)=>a-b);
   game.dataset.medianFrame=sorted[Math.floor(sorted.length/2)].toFixed(1);
   game.dataset.p90Frame=sorted[Math.floor(sorted.length*.90)].toFixed(1);
   frameProbe.length=0;
  }
 }

 const intent=movementIntent(touch,inputs),retreating=Boolean(shrineRetreat),fast=!retreating&&!forestAftermath&&!forestResume&&(intent?.fast??false);let speed=updateForestAftermath(dt);
 if(shrineRetreat){
  const dx=shrineRetreat.x-hero.x,dz=shrineRetreat.z-hero.z,d=Math.hypot(dx,dz);
  if(d<.035){shrineRetreat=null;clear();}
  else{
   const u=dx/d,v=dz/d;face=[u,v];speed=stepShrine(hero,u,v,Math.min(d,dt*1.15),stage.obstacles,!hasShirotae());
   if(speed<.0001&&dt>.001){shrineRetreat=null;clear();}
  }
 }
 if(battleSpacing){
  const dx=battleSpacing.target.x-hero.x,dz=battleSpacing.target.z-hero.z,d=Math.hypot(dx,dz);
  if(d<.035)stopEncounterWalk();
  else{
   const u=dx/d,v=dz/d;face=[u,v];
   speed=walkCombatGround(hero,u,v,Math.min(d,dt*1.85));
   if(speed<.0001&&dt>.001)stopEncounterWalk();
  }
 }
 const seaQAKind=document.documentElement.dataset.releaseMode!=='production'&&frameProbe?launchParams.get('seaBattle'):null;
 if(!debugConfig&&innerSail&&!skirmish&&!battleLoading&&!statusPanel.open&&!talk&&!connection&&cinema==='off'){
  let sailed=0;
  if(intent){const [wx,wz]=relativeMotion(intent.x,intent.z,roadsideInputYaw(hero,'world'));sailed=steerInner(innerSail,wx,wz,dt*INNER_BOAT_SPEED,innerTerrain,innerPartySize());}
  const landing=Boolean(innerArrival());
  if(landing)seaPace.reset();
  const forced=seaQAKind&&!seaQAUsed;
  if(!landing&&now>=encounterDelay&&(forced||enableRandomEncounters&&sailed>.001&&seaPace.step(sailed*encounterPaceMultiplier(equipment,activeFieldParty().filter(m=>m.vitals.hp>0).map(m=>m.id))))){
   const encounter=seaBattleSite(innerSail,innerTerrain,{landing,kind:forced?seaQAKind:null,partySize:innerPartySize()});
   if(encounter){seaQAUsed ||= Boolean(forced);seaPace.reset();startCombat({...encounter,...toContinuousWorld(encounter)});}else seaPace.defer();
  }
 }
 if(!debugConfig&&intent&&!forestAftermath&&!forestResume&&!innerSail&&!voyage&&!retreating&&!statusPanel.open&&!talk&&!teaAction&&!connection&&!skirmish&&!battleLoading&&!windEntrance&&!earthEmergence&&!earthSceneFade&&!earthCutaway&&cinema==='off'){
   const yaw=zone==='tenyo'?SHRINE_YAW:(zone==='world'||zone==='windfield')?roadsideInputYaw(hero,zone):zone==='island'?ISLAND_YAW:initialYaw;
   const [wx,wz]=relativeMotion(intent.x,intent.z,yaw);
   const length=dt*intent.speed*equipmentRunMultiplier(equipment,intent.fast),prevX=hero.x,prevZ=hero.z;
   playerPassage.begin(zone,dt);
   const regionMove=policy=>{const index=playerObstacleIndex(stage.obstacles,policy);return (p,u,v,n)=>isEarthZone(zone)?walkEarth(zone,p,u,v,n,index,earthResolved):zone==='tenyo'?stepShrine(p,u,v,n,index,!hasShirotae()):zone==='island'?stepIsland(p,u,v,n,index):zone==='world'?walkContinuous(p,u,v,n,index,lakeCrossed,earthResolved,Boolean(windStoryFlags&WIND_FLAGS.bond)):forestLocalZone(zone)?walkForestLocal(zone,p,u,v,n,index):zone==='woodwork-village'?walkWoodworkVillage(p,u,v,n,index,handled):zone==='east-port'?walkEastPort(p,u,v,n,index,null):zone==='bridge-village'?walkBridgeVillage(p,u,v,n,index,Boolean(windStoryFlags&4),null):zone==='windfield'?walkWind(p,u,v,n,index):zone==='lake'?stepLake(p,u,v,n,index,mizuchiResolved):zone==='field'?stepField(p,u,v,n,index):step(p,u,v,n,variant,index,stage.castPositions,gardenOpen,policy);};
   speed=walkWithAssist(hero,wx,wz,length,regionMove(playerObstaclePolicy(playerPassage)),regionMove(playerObstaclePolicy()));
   playerPassage.finish();face=[wx,wz];
   const crossed=speed>0?crossedRoomEntrance(zone,{x:prevX,z:prevZ},hero):null;
   if(crossed&&lakeRooms.open(crossed.id,{zone,travellerDeparted:lakeCrossed,entryPortal:crossed.portal??'primary'})){
    arrivalCaption.hide();game.dataset.lakeRoom=crossed.id;clear();requestAnimationFrame(frame);return;
   }
   if((zone==='lake'||zone==='world'||zone==='windfield')&&speed>0&&areaCaptionName(zone,hero).replace('北東の大陸','西の大地')!==lastAreaCaption)showAreaArrival();
   if(openingStory&&speed>0){
    const travel=zone==='tenyo'?shrineCrossing({x:prevX,z:prevZ},hero):zone==='island'?islandShrineCrossing({x:prevX,z:prevZ},hero):walkingTransition(zone,{x:prevX,z:prevZ},hero,{lakeCrossed,earthResolved,windStoryFlags,front:lakeCarpentryPreview});
    if(travel?.id==='tenyo-turn-back'){
     dialogue(travel.dialogue,()=>{shrineRetreat=travel.target;clear();},true);
    }else if(travel)travelOldRoad(travel);
    else if(windTenguAftermathEvent(zone,{x:prevX,z:prevZ},hero,windStoryFlags)){startWindAftermath(windTenguAftermathEvent(zone,{x:prevX,z:prevZ},hero,windStoryFlags));}
    else if(windTenguEvent(zone,{x:prevX,z:prevZ},hero,windStoryFlags)){startWindEntrance(windTenguEvent(zone,{x:prevX,z:prevZ},hero,windStoryFlags));}
    else if(guardianArrival(zone,hero,earthBriefed,earthResolved)&&!earthAwake){startEarthEmergence();}
    else if(zone==='world'&&hasShirotae()&&now>=encounterDelay&&warajiEncounter(toWindAtlas(hero),handled)){const event=warajiEncounter(toWindAtlas(hero),handled);startCombat(toContinuousWorld(event));}
    else if(enableRandomEncounters&&zone!=='bridge-village'&&zone!=='east-port'&&zone!=='woodwork-village'&&zone!=='forest-sanctum'&&zone!=='tenyo'&&now>=encounterDelay&&(zone!=='valley'||teaState==='heard'||teaState==='examined')){
     const mx=hero.x-prevX,mz=hero.z-prevZ,moved=Math.hypot(mx,mz);
     const ordinaryMetres=equipment.bag.bellCharm?moved*encounterPaceMultiplier(equipment,activeFieldParty().filter(m=>m.vitals.hp>0).map(m=>m.id)):moved;
     if(zone==='field'){
      const safe=p=>!!travelAt('field',p)||Math.hypot(p.x-FIELD_RETURN.x,p.z-FIELD_RETURN.z)<2.1||!!fieldInteraction(p);
      if(!safe(hero)){
       const options={...stage,safe,handled,rank:heroGrowth(heart).level};
       // Rare first discovery uses the wider enemy habitat and actual heading,
       // rather than requiring an unrelated random-distance threshold.
       const rare=foothillEncounterSite(hero,[mx,mz],{...options,onlyRare:true});
       if(rare){foothillPace.reset();startCombat(rare);}
       else if(foothillPace.step(ordinaryMetres)){
        const event=foothillEncounterSite(hero,[mx,mz],options);
        if(event){foothillPace.reset();startCombat(event);}
        else foothillPace.defer();
       }
      }
     }else if(zone==='world'){
      const coastal=Boolean(windStoryFlags&WIND_FLAGS.bond);
      if(worldUsesWindEncounters(hero,coastal)){
       const p=toWindAtlas(hero),shift=(x,z)=>toContinuousWorld({x,z});
       const translateIndex=index=>({blocks(ox,oz,x,z,r){const a=shift(ox,oz),b=shift(x,z);return index.blocks(a.x,a.z,b.x,b.z,r);}});
       const translated={height:(x,z)=>{const q=shift(x,z);return stage.height(q.x,q.z);},obstacles:translateIndex(stage.obstacles),spawnObstacles:translateIndex(stage.spawnObstacles),waterObstacles:stage.waterObstacles&&translateIndex(stage.waterObstacles),seaY:stage.seaY};
       const safe=windEncounterSafe(p);if(safe&&!windWasSafe)windPace.reset();windWasSafe=safe;
       const options={...translated,joined:hasShirotae(),handled};
       const rare=!safe&&windEncounterSite(p,[mx,mz],{...options,onlyRare:true});
       if(rare||!safe&&windPace.step(ordinaryMetres)){
        const event=rare||windEncounterSite(p,[mx,mz],options);
        if(event){windPace.reset();startCombat({...event,...toContinuousWorld(event),zone:'world',enemies:event.enemies?.map(e=>({...e,...toContinuousWorld(e)}))});}else windPace.defer();
       }
      }else if(!(lakeCrossed&&nearby(FAR_WORLD,3.2))&&!isOverlandEncounterSafe(hero,earthResolved,coastal)&&overlandPace.step(ordinaryMetres)){
       const event=overlandEncounterSite(hero,[mx,mz],{...stage,coastal});
       if(event){overlandPace.reset();startCombat(event);}
       else overlandPace.defer();
      }
     }else if(zone==='windfield'){
      const safe=windEncounterSafe(hero);if(safe&&!windWasSafe)windPace.reset();windWasSafe=safe;
      const options={...stage,joined:hasShirotae(),handled};
      const rare=!safe&&windEncounterSite(hero,[mx,mz],{...options,onlyRare:true});
      if(rare||!safe&&windPace.step(ordinaryMetres)){
       const event=rare||windEncounterSite(hero,[mx,mz],options);
       if(event){windPace.reset();startCombat(event);}else windPace.defer();
      }
     }else if(zone==='forest-dungeon'){
      if(forestEncounterSafe(hero)){windPace.reset();}else if(windPace.step(ordinaryMetres)){const event=forestEncounterSite(hero,[mx,mz],stage);if(event){windPace.reset();startCombat(event);}else windPace.defer();}
     }else if(zone==='clay'){
      if(!claySafe(hero)){
       const options={...stage,handled};
       const rare=clayEncounterSite(hero,[mx,mz],{...options,onlyRare:true});
       if(rare){clayPace.reset();startCombat(rare);}
       else if(clayPace.step(ordinaryMetres)){
        const event=clayEncounterSite(hero,[mx,mz],options);
        if(event){clayPace.reset();startCombat(event);}else clayPace.defer();
       }
      }
     }else{
      const event=findEncounter(zone,hero,moved,mx/(moved||1),mz/(moved||1),handled);
      if(event)startCombat(event);
     }
    }
   }
 }else playerPassage.reset();
 if(!debugConfig&&cinema==='off'&&!talk&&!connection&&!battleLoading&&!skirmish&&!earthEmergence&&!earthAwake&&!earthSceneFade&&!statusPanel.open&&now>=encounterDelay&&guardianArrival(zone,hero,earthBriefed,earthResolved))startEarthEmergence();
 updateWindEntrance(dt);
 let teaPose=null,heldTea=null;
 if(teaAction?.ready){
  const shot=teaAction;
  shot.t+=document.hidden?0:dt;
  const approach=shot.approach;
  if(shot.t<approach){
   const u=shot.t/approach,a=u*u*(3-2*u);
   const {x,z}=teaApproachPoint(shot.route,a);
   const dx=x-hero.x,dz=z-hero.z;speed=Math.hypot(dx,dz);
   if(speed>.002){step(hero,dx/speed,dz/speed,speed,variant,stage.obstacles,stage.castPositions,gardenOpen);face=[dx/speed,dz/speed];}
  }else{
   // Sit beside the tray, drink, then hold the seated pose until every page
   // of the conversation is advanced. Only then play the existing rise.
   if(Math.hypot(hero.x-TEA_SEAT.x,hero.z-TEA_SEAT.z)<.20){hero.x=TEA_SEAT.x;hero.z=TEA_SEAT.z;}
   else{teaAction=null;modeButton.disabled=false;game.dataset.teaMotion='blocked';dialog('緋月',['縁側の方から近づいてみよう。']);}
   if(teaAction){
    const previous=shot.teaPhase??'approach',frame=teaDialogueFrame(shot.teaTime??0,document.hidden?0:dt,previous);
    shot.teaTime=frame.time;shot.teaPhase=frame.state;teaPose=frame.time;face=[0,1];game.dataset.teaMotion=teaPose.toFixed(2);
    if(frame.state==='conversing'&&previous!=='conversing'){
     teaState=shot.beat.next;game.dataset.teaStory=teaState;
     dialogue(shot.beat.dialogue,()=>{if(teaAction===shot)shot.teaPhase='rise';},true);
     talk.npcId='host';
    }
    if(frame.state==='done'){
     teaAction=null;game.dataset.teaMotion='done';modeButton.disabled=false;
     if(!shot.was3D)void useDisplay(false);
    }
   }
  }
 }
 let boatFrame=null;
 if(innerSail){
  const t=reduce?0:(now-start)/1000;boatFrame=innerVisualFrame(t);
  if(skirmish?.event.sea){
   const a=seaBattleAnchors(innerSail,skirmish.event.side,t,skirmish.kind),h=toContinuousWorld(a.hero),w=toContinuousWorld(a.white);
   const target={x:skirmish.fx,z:skirmish.fz};
   const healfocus=skirmish.state.mode==='spell'&&['whiteHeal','whitePurify'].includes(skirmish.state.whiteArt)&&skirmish.state.actionTarget==='hizuki'?h:target;
   boatFrame={...boatFrame,hero:h,passenger:{...w,bearing:Math.atan2(healfocus.x-w.x,healfocus.z-w.z),seated:false}};
   skirmish.whitePosition=w;face=skirmish.face;
  }else face=[Math.sin(boatFrame.bearing),Math.cos(boatFrame.bearing)];
  Object.assign(hero,{x:boatFrame.hero.x,z:boatFrame.hero.z});speed=0;
 }
 if(voyage){
  voyage.elapsed=Math.min(VOYAGE_SECONDS,voyage.elapsed+(document.hidden?0:dt));
  boatFrame=voyagePose(voyage.elapsed,voyage.returning,voyage.start,voyage.passengerStart);
  const previous={...hero};hero.x=boatFrame.hero.x;hero.z=boatFrame.hero.z;
  face=[Math.sin(boatFrame.bearing),Math.cos(boatFrame.bearing)];
  speed=boatFrame.moving?Math.hypot(hero.x-previous.x,hero.z-previous.z):0;
  if(boatFrame.done){lakeCrossed=true;voyage=null;showAreaArrival();clear();}
 }
 stage.setWindPermit?.(Boolean(windStoryFlags&4));
 const windChildrenShot=windEntrance?.phase==='children';
 const ground=boatFrame?.hero.y??(zone!=='valley'?stage.height(hero.x,hero.z):surfaceHeight(hero.x,hero.z,cellSize));
 let pose=fixedPose(hero,cam.aspect),hardLook=false,listen=hero,shot=null,combatDisplay=null,combatJump=null,brushFrame=null;
 if(zone==='field'){
  const dist=cam.aspect<.75?5.38:4.68,fx=Math.sin(initialYaw),fz=-Math.cos(initialYaw);
  const x=hero.x-fx*dist+1.13,z=hero.z-fz*dist+.39;
  const y=Math.max(ground+2.47,stage.height(x,z)+.92);
  pose={eye:[x,y,z],focus:[x+fx*9,y-1.44,z+fz*9]};
 }
 if(isEarthZone(zone)||zone==='bridge-village'||zone==='east-port'||zone==='woodwork-village'||forestLocalZone(zone))pose=localExplorationPose(hero,stage.height,cam.aspect,playLens());
 if(zone==='tenyo')pose=shrinePose(hero,ground,cam.aspect,playLens());
 if(zone==='island')pose=islandPose(hero,ground,cam.aspect);
 // Both endpoints use the approved shared cameras. The area is still
 // 'world': no new scene, travel event, fade or movement reset.
 if(zone==='world')pose=(skirmish?overlandBattleBasePose:lookOverland)(hero,ground,cam.aspect);
 if(zone==='windfield')pose=(skirmish?overlandBattleBasePose:lookOverland)(hero,ground,cam.aspect);
 const roadsideFrame=(zone==='world'||zone==='windfield')?roadsideExplorationFrame(hero,stage.height,cam.aspect,zone,Boolean(skirmish),ground):null;
 if(roadsideFrame?.weight>0&&!skirmish)pose=roadsideFrame.pose;
 let storyCameraAnchor=null;
 if(zone==='forest-sanctum'&&forestVision?.kind==='flower-contract'&&talk){
  pose=forestContractShot(stage.height,cam.aspect);storyCameraAnchor={x:pose.focus[0],y:pose.focus[1],z:pose.focus[2]};
  hardLook=reduce;listen=storyCameraAnchor;
 }
 if(windEntrance?.kind==='after'&&!windChildrenShot){
  const w=windEntrance,mid={x:(w.at.x+hero.x)/2,z:(w.at.z+hero.z)/2},speaker=talk?.pages[talk.i]?.[0];
  const narrow=cam.aspect<.80,kite=w.phase==='kite'||w.phase==='kite-dialogue'||talk?.pages[talk.i]?.[2]==='flower-bond';
  const target=narrow&&!kite?(speaker==='天狗'||w.phase==='depart'?w.at:hero):mid;
  if(narrow){storyCameraAnchor={...target,y:stage.height(target.x,target.z)+(target===w.at?1.5:kite?1.8:.7)};hardLook=true;}

  const shared=roadsideExplorationFrame(target,stage.height,cam.aspect,zone,false,stage.height(target.x,target.z));
  if(shared?.weight>0)pose=shared.pose;
 }
 if(windChildrenShot){const q=windEntrance.focus;pose=localExplorationPose(q,stage.height,cam.aspect,playLens());listen=q;hardLook=true;storyCameraAnchor={...q,y:stage.height(q.x,q.z)+.85};}
 const viewYaw=zone==='tenyo'?SHRINE_YAW:roadsideFrame?.yaw??(zone==='island'?ISLAND_YAW:initialYaw);
 if(zone==='lake')pose=(natureScenery?lakesideSceneryPose:lakesidePose)(hero,stage.height,cam.aspect,playLens(),wideLakeCamera);
 if(boatFrame&&!boatFrame.inner&&!boatFrame.done){
  const d=cam.aspect<.8?5.9:5.2,fx=.67,fz=.74;
  pose={eye:[hero.x-fx*d,ground+3.7,hero.z+fz*d],focus:[hero.x+.15,ground+.59,hero.z],fov:playLens()};
 }
 if((earthEmergence||earthAwake&&talk&&!earthResolved)&&zone==='clay'){
  pose=guardianStoryPose(hero,GUARDIAN_AT,stage.height,cam.aspect);
 }
 if(skirmish&&foe){
  const state=skirmish.state,p=phaseLab(state,skirmish.t),m=state.mode;
  const {fx,fz,foeY}=skirmish;
  const sea=Boolean(skirmish.event.sea&&innerSail);
  const height=sea?(x,z)=>ground:battleFloor;
  const blocked=(x,z)=>zone==='clay'&&height(x,z)>ground+1.1||stage.obstacles.blocks(x,z,x,z,.06)||stage.architectureBounds?.some(b=>
   x>=b.min.x-.12&&x<=b.max.x+.12&&z>=b.min.z-.12&&z<=b.max.z+.12);
  pose=fieldCombatShot({base:{...pose,fov:pose.fov??playLens()},hero:{...hero,y:ground},foe:{x:fx,y:foeY,z:fz},
   mode:m,progress:p,aspect:cam.aspect,height,blocked,reduced:reduce,leap:m==='attack',foeFraming:skirmish.foeFraming,billboardFit:Boolean(skirmish.foeFraming&&!skirmish.boss&&!skirmish.stoneBoss&&!skirmish.windBoss)});
  const elapsed=skirmish.t-state.phaseAt,attackCue=jumpBattleTiming.attack.impact;
  const offensiveArt=m==='heroCast'&&state.heroArt&&state.heroArt!=='heroCast';
  const cut=sea||offensiveArt||m==='attack'&&state.attackMode!=='melee'?'wide':fieldBattleCut(m);
  if(sea){
   if(skirmish.seaCameraAspect!==cam.aspect){
    const h=(x,z)=>{const p=toContinuousWorld({x,z});return stage.height(p.x,p.z);};
    const s=seaBattleCamera(innerSail,skirmish.event.side,cam.aspect,skirmish.kind,h),convert=([x,y,z])=>{const p=toContinuousWorld({x,z});return [p.x,y,p.z];};
    skirmish.seaCameraPose={eye:convert(s.eye),focus:convert(s.focus),fov:s.fov,shiftX:s.shiftX};skirmish.seaCameraAspect=cam.aspect;hardLook=true;
   }
   pose=skirmish.seaCameraPose;
  }
  else if(cut==='hero'){
   pose=fieldCommandShot({hero:{...hero,y:ground},foe:{x:fx,z:fz},wide:pose,aspect:cam.aspect,height,blocked,progress:elapsed/850,reduced:reduce});
  }else if(!reduce&&m==='attack'){
   const beat=Math.max(0,1-Math.abs(elapsed-attackCue)/290);
   pose={...pose,fov:pose.fov-(cam.aspect<.8?0:2.3)*beat*beat};
  }
  if(cut!==skirmish.cut){hardLook=true;skirmish.cut=cut;}
  game.dataset.battleShot=cut==='hero'?(m==='ready'?'command':m==='win'?'victory':'technique'):'wide';
  const shellHold=!enemyArtAttacks(state.enemyAction)||state.setup.enemy.shell&&state.turn%3===0;
  const windup=!shellHold&&m==='enemy'&&elapsed<ENEMY_ANTICIPATION;
  const strikeTime=elapsed-(m==='enemy'?ENEMY_ANTICIPATION:0);
  const strikePhase=(m==='enemy'||m==='guard')?Math.max(0,Math.min(1,strikeTime/jumpBattleTiming[m].length)):0;
  const strike=!reduce&&!shellHold?Math.sin(Math.PI*strikePhase)**5:0;
  if(m==='attack'&&(sea||state.attackMode==='wind-blade'||state.attackMode==='unreachable')){
   const ms=seaMeleeClock(elapsed,attackCue,jumpBattleTiming.attack.length),d=hero3d.shortOffset(ms,reduce),ax=hero.x+face[0]*d,az=hero.z+face[1]*d;
   combatDisplay={x:ax,z:az,y:ground,lift:0};
   const criticalAge=skirmish.criticalAt===undefined?Infinity:skirmish.t-skirmish.criticalAt;
   const hit=state.acted&&!state.dodged&&state.attackMode!=='unreachable',tipAt=t=>{
    const c=seaMeleeClock(t,attackCue,jumpBattleTiming.attack.length);
    if(!hero3d.shortBladeAt(c,reduce,beamTip))return null;
    const offset=hero3d.shortOffset(c,reduce),[dx,dz]=face,wx=hero.x+dx*offset,wz=hero.z+dz*offset;
    return {x:wx+beamTip.x*dz+beamTip.z*dx,z:wz-beamTip.x*dx+beamTip.z*dz,y:ground+.026+beamTip.y};
   };
   if(state.attackMode==='wind-blade'){
    const source=tipAt(attackCue-245)??{x:hero.x,y:ground+.9,z:hero.z},target={x:fx,y:foeY+(enemySpriteSpec(skirmish.kind)?.height??1.5)*.63,z:fz};
    const windBlade=fuujinFlight({mode:state.attackMode,elapsed,impact:attackCue,source,target,dodged:state.dodged});
    if(windBlade){const cue=leapBrushCue({elapsed,impact:attackCue,hit,close:true,reduced:reduce});brushFrame={cue:{...cue,slash:0},contact:hit?target:null,tips:[],windBlade,reduced:reduce};}
   }else if((elapsed>=attackCue-94&&elapsed<attackCue+132)||criticalAge<CRITICAL_BRUSH_MS){
    const target={x:fx,y:foeY,z:fz,height:enemySpriteSpec(skirmish.kind).height};
    const contact=hit?brushContact(tipAt(attackCue),target,face):null,criticalCue=criticalBrushCue({age:criticalAge,hit,critical:state.critical,reduced:reduce}),cue=leapBrushCue({elapsed,impact:attackCue,hit,close:!!contact,reduced:reduce});
    const tipTime=Math.min(elapsed,attackCue+9),tips=cue.slash>0?Array.from({length:7},(_,i)=>tipAt(tipTime-(6-i)*11)).filter(Boolean):[];
    brushFrame={cue,contact,tips,criticalCue,criticalTips:criticalCue?Array.from({length:11},(_,i)=>tipAt(attackCue+9-(10-i)*8.8)).filter(Boolean):[],reduced:reduce};
   }
   if(frameProbe){game.dataset.leapStage='deck';game.dataset.leapHeight='0';game.dataset.leapTravel=d.toFixed(3);}
  }else if(m==='attack'){
   combatJump=jumpAttackPose(elapsed,skirmish.gap,skirmish.clearAdvance,reduce,skirmish.stoneBoss||skirmish.windBoss?4.5:3.08);
   const d=combatJump.distance,ax=hero.x+face[0]*d,az=hero.z+face[1]*d;
   combatDisplay={x:ax,z:az,y:height(ax,az),lift:combatJump.lift};
   const criticalAge=skirmish.criticalAt===undefined?Infinity:skirmish.t-skirmish.criticalAt;
   if((elapsed>=attackCue-94&&elapsed<attackCue+132)||criticalAge<CRITICAL_BRUSH_MS){
    const hit=state.acted&&!state.dodged;
    const tipAt=ms=>{
     if(!hero3d.leapBladeAt(ms/1000,beamTip))return null;
     const sample=jumpAttackPose(ms,skirmish.gap,skirmish.clearAdvance,reduce,skirmish.stoneBoss||skirmish.windBoss?4.5:3.08);
     const [dx,dz]=face,wx=hero.x+dx*sample.distance,wz=hero.z+dz*sample.distance;
     return {x:wx+beamTip.x*dz+beamTip.z*dx,z:wz-beamTip.x*dx+beamTip.z*dz,y:height(wx,wz)+.026+sample.lift+beamTip.y};
    };
    const target={x:fx,y:foeY,z:fz,height:skirmish.boss?1.15:skirmish.stoneBoss?2.5:skirmish.windBoss?2.4:enemySpriteSpec(skirmish.kind).height};
    const contact=hit?brushContact(tipAt(attackCue),target,face):null;
    const criticalCue=criticalBrushCue({age:criticalAge,hit,critical:state.critical,reduced:reduce});
    const cue=leapBrushCue({elapsed,impact:attackCue,hit,close:!!contact,reduced:reduce});
    const tipTime=Math.min(elapsed,attackCue+9);
    const tips=cue.slash>0?Array.from({length:7},(_,i)=>tipAt(tipTime-(6-i)*11)).filter(Boolean):[];
    const criticalTips=criticalCue?Array.from({length:11},(_,i)=>tipAt(attackCue+9-(10-i)*8.8)).filter(Boolean):[];
    brushFrame={cue,contact,tips,criticalCue,criticalTips,reduced:reduce};
   }
   if(frameProbe){
    game.dataset.leapStage=combatJump.stage;
    game.dataset.leapHeight=combatJump.lift.toFixed(3);
    game.dataset.leapTravel=d.toFixed(3);
   }
  }
  const impact=(m==='attack'&&state.acted&&!state.dodged&&state.attackMode!=='unreachable')?Math.max(0,1-(elapsed-attackCue)/235):(offensiveArt||m==='paper'||m==='spell'&&!['whiteHeal','whitePurify','whiteLullaby'].includes(state.whiteArt))&&state.acted&&!state.dodged?Math.max(0,1-(elapsed-(campaignBattleTiming[m]?.impact??Infinity))/360):0;
  const whiteOffense=m==='paper'||m==='spell'&&!['whiteHeal','whitePurify','whiteLullaby'].includes(state.whiteArt);
  const whiteImpact=campaignBattleTiming[m]?.impact??Infinity;
  const artAge=elapsed-(campaignBattleTiming[m]?.impact??whiteImpact);
  const storm=flowerStormCue(state,artAge);
  if(storm){
   const points=storm.indices.map(i=>{const slot=skirmish.slots[i];const size=skirmish.stoneBoss?2.5:skirmish.windBoss?2.4:skirmish.boss?1.15:enemySpriteSpec(slot.kind).height;return {x:slot.fx,y:slot.foeY+size*.55,z:slot.fz};});
   brushFrame={cue:{slash:0,hit:0},storm:{age:storm.age,points,source:{x:hero.x,y:ground+.9,z:hero.z}},reduced:reduce};
  }
  if(m==='paper'&&elapsed>=467&&elapsed<whiteImpact&&skirmish.whitePosition){
   const y=foeY+(skirmish.stoneBoss?1.5:skirmish.windBoss?2.1:skirmish.boss?.9:enemySpriteSpec(skirmish.kind).height*.55);
   brushFrame={cue:{slash:0,hit:0},paper:{age:elapsed,tint:shirotaeAttackTint(equipment),to:{x:fx,y,z:fz}},reduced:reduce};
  }
  const artKind=offensiveArt||whiteOffense||m==='spell'&&state.whiteArt==='whiteLullaby'?'ally-spell':m==='heroCast'||m==='spell'&&['whiteHeal','whitePurify'].includes(state.whiteArt)?'ally-heal':['enemy','guard','whiteGuard'].includes(m)?state.enemyAction?.kind:null;
  if(!storm&&['ally-spell','ally-heal','spell','heal','guard','charge'].includes(artKind)&&state.acted&&!state.dodged&&artAge>=0&&artAge<560){
   const foeTarget=['ally-spell','heal','guard','charge'].includes(artKind);
   const ally=state.actionTarget==='white'&&skirmish.whitePosition?skirmish.whitePosition:hero;
   const y=foeTarget?foeY+(skirmish.stoneBoss?1.5:skirmish.windBoss?2.1:skirmish.boss?.9:enemySpriteSpec(skirmish.kind).height*.55):height(ally.x,ally.z)+.78;
   brushFrame={cue:{slash:0,hit:0},art:{kind:artKind,age:artAge,tint:m==='paper'?shirotaeAttackTint(equipment):m==='spell'?WHITE_ARTS[state.whiteArt]?.tint:undefined,at:{x:foeTarget?fx:ally.x,y,z:foeTarget?fz:ally.z}},reduced:reduce};
  }
  const retreat=m==='win'?Math.min(1,elapsed/540):0;
  const emerge=fieldEnemyReveal(m,elapsed,reduce);
  const recoilHop=fieldEnemyHitHop({mode:m,elapsed,acted:state.acted&&!state.dodged&&state.attackMode!=='unreachable',reduced:reduce,timing:jumpBattleTiming});
  const dodge=m==='attack'&&state.dodged&&!reduce?dodgeEnvelope(elapsed,attackCue):0;
  const hop=!reduce?m==='enter'?Math.sin(Math.PI*emerge)*.18:strike*.13+recoilHop+dodge*.12+Math.sin(Math.PI*retreat)*.10:0;
  const reaction=fieldEnemyReaction({mode:m,elapsed,acted:state.acted&&!state.dodged&&state.attackMode!=='unreachable',hero,foe:{x:fx,z:fz},clearance:skirmish.clearRecoil,reduced:reduce,timing:jumpBattleTiming});
  const retreatDodge=Math.min(.56,skirmish.clearRecoil)*dodge;
  const x=reaction.x+(retreatDodge-strike*.96)*face[0],z=reaction.z+(retreatDodge-strike*.96)*face[1];
  if(skirmish.boss){const yaw=foe.root.rotation.y;foe.root.position.set(MIZUCHI_POOL.x-Math.cos(yaw)*.39,streamY(MIZUCHI_POOL.x)-.08,MIZUCHI_POOL.z+Math.sin(yaw)*.39);}
  else if(skirmish.stoneBoss)foe.root.position.set(GUARDIAN_AT.x,height(GUARDIAN_AT.x,GUARDIAN_AT.z),GUARDIAN_AT.z);
  else if(skirmish.windBoss)foe.root.position.set(fx,height(fx,fz),fz);
  else if(Number.isFinite(skirmish.waterY))foe.root.position.set(fx,skirmish.waterY,fz);
  else foe.root.position.set(x,height(x,z),z);
  if(frameProbe){
   game.dataset.foeSetback=reaction.offset.toFixed(3);
   game.dataset.foeLift=hop.toFixed(3);
   game.dataset.foeFlash=impact.toFixed(3);
   game.dataset.foeGap=Math.hypot(x-hero.x,z-hero.z).toFixed(3);
   game.dataset.attackElapsed=Math.round(elapsed).toString();
  }
  const downAt=skirmish.windBoss?null:skirmish.slots[state.activeEnemyIndex??0].redeemedAt;
  const opacity=(skirmish.boss||skirmish.stoneBoss||skirmish.windBoss)?1:fieldFoeOpacity(state,p,elapsed,reduce);
  const motion={mode:m,elapsed,timing:campaignBattleTiming[m],anticipation:ENEMY_ANTICIPATION,hold:shellHold,reduced:reduce};
  foe.update({motion,groundHeight:height,time:skirmish.t/1000,mode:skirmish.windBoss&&state.enemy<=0?'peace':m,attack:(skirmish.boss||skirmish.stoneBoss||skirmish.windBoss)?strike:0,hit:impact,reveal:downAt==null?opacity:opacity*Math.max(0,1-(skirmish.t-downAt)/520),lift:(skirmish.boss||skirmish.stoneBoss||skirmish.windBoss)?0:hop,squash:!reduce?(windup?Math.sin(Math.PI*elapsed/ENEMY_ANTICIPATION)*.055:m==='ready'?Math.sin(skirmish.t/360)*.019:impact*.10):0,flash:impact});
  for(const [slotIndex,slot] of skirmish.slots.entries()){
   const {actor,redeemedAt}=slot;
   const fade=skirmish.windBoss||redeemedAt==null?1:Math.max(0,1-(skirmish.t-redeemedAt)/520);
   if(actor!==foe){
    actor.root.position.set(slot.fx,slot.foeY,slot.fz);
    const stormHit=storm&&state.acted&&storm.indices.includes(slotIndex)?impact:0;
    actor.update({time:skirmish.t/1000+.37,mode:'idle',groundHeight:height,reveal:fade*opacity,hit:stormHit,flash:stormHit,motion:{reduced:reduce}});
   }
   if(cut==='hero'||!fade)actor.root.visible=false;
  }
  if(frameProbe)game.dataset.enemyActors=JSON.stringify(skirmish.slots.map(({actor,kind,redeemedAt})=>({kind,model:actor.modelId??'sprite',active:actor===foe,visible:actor.root.visible,pose:actor.root.userData.motion,yaw:actor.root.rotation.y,redeemed:redeemedAt!=null})));
  actor.visible=false;hero3d.root.visible=true;
  const close=commands.querySelector('[data-move=close]');
  close.disabled=m==='win'?skirmish.t-state.phaseAt<1690:m==='lose'?skirmish.t-state.phaseAt<1550:false;
 }
 const poolShot=lookMizuchi&&!reduce;
 if(poolShot)pose=mizuchiShot(hero,stage.height,cam.aspect,playLens());
 const millShot=lookMill&&!reduce;
 if(millShot){
  pose={eye:[-4.18,3.24,-13.0],focus:[.14,1.47,-16.26],fov:playLens(),facingAxis:[0,1]};
  if(readableCloseups&&stage.millCenter)pose=chooseCloseup('mill',scene,stage.height,pose,waterwheelSubjects(stage.millCenter),cam.aspect);
 }
 if(cinema!=='off'){
  if(cinema==='playing'&&!document.hidden)cinemaClock+=Math.min(.3,elapsed/1000);
  shot=sampleOpening(cinemaClock,cam.aspect);
  if(shot.finished){endOpening();shot=null;}
  else{
   pose=shot;hardLook=true;
   listen=reduce?hero:{x:pose.eye[0],z:pose.eye[2]};
   shadow.visible=shot.showHero;
   actor.visible=!use3D&&shot.showHero;if(hero3d)hero3d.root.visible=use3D&&shot.showHero;
   transfer.update(cinemaClock,shot.portal,reduce);
   $('opening-fade').style.opacity=reduce?0:shot.fade;
   setRubyText($('opening-line'),shot.line);
   $('opening-title').hidden=!shot.title;
   if(frameProbe){game.dataset.shot=shot.id;game.dataset.transfer=shot.portal.toFixed(2);game.dataset.reveal=(shot.arrival?.reveal??0).toFixed(2);}
  }
 }
 const showIsland=hanagasuminoView(zone,talk);
 if(showIsland){
  pose=hanagasuminoPose(zone,hero,ground,cam.aspect);
  if(!islandShot)face=pose.face;
 }
 stage.showHanagasumino?.(showIsland);
 if(showIsland!==islandShot){hardLook=true;islandShot=showIsland;}
 if(earthCutaway){
  // The shot centres the two existing residents and their bell table. No player teleport is shown.
  const q={x:EARTH_DISPLAY_BELL.x+.44,z:EARTH_DISPLAY_BELL.z-.82},y=stage.height(q.x,q.z),d=cam.aspect<.8?4.05:3.35;
  pose={eye:[q.x-1.7,y+2.10,q.z+d],focus:[q.x,y+.59,q.z],fov:playLens()};
 }
 const lens=pose.fov??playLens(),range=showIsland?pose.far:160;
 if(cam.fov!==lens||cam.far!==range){cam.fov=lens;cam.far=range;cam.updateProjectionMatrix();}
 if(frameProbe)game.dataset.vista=showIsland?'hanagasumino':'off';
 if(teaPose!==null&&!reduce){
  const y=foundations.house.porch;
  pose={eye:[TEA_SEAT.x+1.82,y+1.52,TEA_SEAT.z+2.6],focus:[TEA_SEAT.x+.17,y+.53,TEA_SEAT.z],fov:playLens()};
  if(readableCloseups)pose=chooseCloseup('tea',scene,stage.height,pose,[[TEA_SEAT.x,y+.62,TEA_SEAT.z],[TEA_SEAT.x+.20,y+.38,TEA_SEAT.z]],cam.aspect);
 }
 const gateShot=zone==='valley'&&!reduce&&cinema==='off'&&now<gateCutUntil&&talk;
 if(gateShot){
  const bank=surfaceHeight(9.57,-3.06,cellSize);
  pose={eye:[7.21,bank+1.95,-.82+(cam.aspect<.85?.70:0)],focus:[9.91,bank+.69,-3.35],fov:playLens()};
  if(readableCloseups)pose=chooseCloseup('sluice',scene,stage.height,pose,[[9.91,bank+.69,-3.35],[9.74,bank+.29,-3.15]],cam.aspect);
 }
 const transit=shot?.arrival,display=transit??combatDisplay??hero;
 const floor=transit?surfaceHeight(display.x,display.z,cellSize):(combatDisplay?.y??ground);
 const reveal=transit?.reveal??1;
 const bearing=transit?.bearing??Math.atan2(...face);
 const travel=transit?Math.max(0,transit.d-cinemaDistance):speed;
 if(transit)cinemaDistance=transit.d;
 const mode=selectMotion(transit?transit.walking:travel>.0001,fast&&!transit&&!boatFrame);
 const cell=sampleMotion(mode,compassDir(...(transit?[Math.sin(bearing),Math.cos(bearing)]:face),viewYaw),phase,travel);phase=cell.phase;
 const tag=[mode,cell.row,cell.frame].join(':');
 if(!use3D&&data&&tag!==last){brush.clearRect(0,0,96,144);brush.drawImage(data[mode],cell.frame*96,cell.row*144,96,144,0,0,96,144);atlas.needsUpdate=true;last=tag;}
 game.dataset.motion=mode;game.dataset.motionFrame=String(cell.frame);
 if(!skirmish&&cinema==='off'){actor.visible=!use3D&&!earthCutaway&&!windChildrenShot;shadow.visible=!earthCutaway&&!windChildrenShot;if(hero3d)hero3d.root.visible=use3D&&!earthCutaway&&!windChildrenShot;}
 actor.position.set(display.x,floor+.045,display.z);
 updatePartyRig(display,(now-start)/1000,dt,boatFrame,fast);
 if(brushFrame?.paper){
  const p=skirmish.whitePosition;
  brushFrame.paper.from=partyRig?.paperOrigin(skirmish.state.phaseAt,brushFrame.paper.age)??{x:p.x,y:battleFloor(p.x,p.z)+.95,z:p.z};
  if(frameProbe)game.dataset.paperOrigin=JSON.stringify(brushFrame.paper.from);
 }
 actor.userData.reveal=reveal;actor.material.userData.revealUniform.value=reveal;
 placeContactShadow(shadow,display.x,display.z,floor,boatFrame?null:battleFloor);shadow.material.opacity=(boatFrame?0:shadow.userData.contact.baseOpacity)*reveal/(1+(combatDisplay?.lift??0)*1.5);
 if(use3D||skirmish){
  hero3d.root.children[0].userData.reveal=reveal;
  hero3d.root.children[0].userData.heroInBattle=!!skirmish;
  hero3d.root.position.set(display.x,floor+.026+(combatDisplay?.lift??0),display.z);
  const standPhase=reduce?0:(now-start)/4100;
  const jumpClip=combatJump&&hero3d.battleJump(combatJump,bearing,now);
  const battleAge=skirmish?skirmish.t-skirmish.state.phaseAt:0;
  const dodgeStart=campaignBattleTiming.enemy.impact-320;
  const heroDodging=!skirmish?.event.sea&&skirmish?.state.mode==='enemy'&&skirmish.state.enemyTarget!=='white'&&skirmish.state.dodged&&battleAge>=dodgeStart;
  const restingFoe=skirmish&&skirmish.state.mode==='enemy'&&(!enemyArtAttacks(skirmish.state.enemyAction)||skirmish.state.enemyTarget==='white');
  const heroBattlePose=skirmish&&hizukiBattlePose(skirmish,{heroDodging,restingFoe,battleAge,dodgeStart,anticipation:ENEMY_ANTICIPATION});
  if((skirmish?.event.sea||['wind-blade','unreachable'].includes(skirmish?.state.attackMode))&&heroBattlePose?.mode==='attack')heroBattlePose.elapsed=seaMeleeClock(battleAge,jumpBattleTiming.attack.impact,jumpBattleTiming.attack.length);
  const battleClip=jumpClip||(heroBattlePose&&hero3d.battle(heroBattlePose.mode,heroBattlePose.elapsed,heroBattlePose.acted,bearing,now,reduce));
  if(frameProbe&&heroBattlePose)game.dataset.hizukiPose=heroBattlePose.mode;else delete game.dataset.hizukiPose;
  if(skirmish)game.dataset.battleMotion=battleClip?(heroDodging?'dodge':skirmish.state.mode):'world';
  if(battleClip){
   game.dataset.battleClip=jumpClip?'leap-'+combatJump.stage:battleClip;
  }else if(boatFrame?.sailing&&hero3d.row(reduce ? .18 : boatFrame.rowPhase,boatFrame.bearing,now)){
   game.dataset.motion='row';
  }else if(teaPose!==null){
   hero3d.root.position.y=foundations.house.porch+.003;
   const c=hero3d.tea(teaPose,TEA_SEAT.angle,now);
   heldTea=[display.x+c[0],hero3d.root.position.y+c[1],display.z+c[2],c[3],c[4]];
  }else hero3d.update(mode,mode==='stand'?standPhase:phase,bearing,dt,now);
 }
 if(frameProbe){
  game.dataset.visualX=display.x.toFixed(2);game.dataset.visualZ=display.z.toFixed(2);
 }
 const explorationFrame=cinema==='off'&&windEntrance?.kind!=='after'&&!windChildrenShot&&!shot&&!skirmish&&!battleLoading&&!showIsland&&!millShot&&!poolShot&&!gateShot&&(!boatFrame||boatFrame.inner)&&!earthEmergence&&!earthCutaway&&!earthSceneFade&&!(earthAwake&&talk&&!earthResolved&&zone==='clay')&&teaPose===null;
 // Shared exploration fallback only; do not touch authored story, battle or lake-voyage cuts.
 const cameraSafety=explorationFrame&&!boatFrame&&!storyCameraAnchor&&!hardLook;
 const boatCameraSafety=explorationFrame&&boatFrame?.inner&&!storyCameraAnchor&&!hardLook;
 cam.userData.explorationForeground=explorationFrame&&!boatFrame&&!storyCameraAnchor;
 const cameraAnchor={x:display.x,y:floor+.78,z:display.z};
 if(cameraSafety)pose=safeExplorationPose(pose,cameraAnchor,stage.height,stage.cameraVolumes,cam.fov);
 const boatCameraSubjects=boatCameraSafety?[{x:display.x,y:floor+.12,z:display.z},...(boatFrame.passenger?[{x:boatFrame.passenger.x,y:boatFrame.passenger.y+.12,z:boatFrame.passenger.z}]:[])]:[];
 if(boatCameraSafety)pose=safeBoatExplorationPose(pose,cameraAnchor,boatCameraSubjects,stage.height);
 targetEye.fromArray(pose.eye);targetLook.fromArray(pose.focus);
 const ease=first||hardLook?1:1-Math.pow(.0005,dt);eye.lerp(targetEye,ease);look.lerp(targetLook,ease);
 if(cameraSafety){
  const actual={eye:eye.toArray(),focus:look.toArray()};
  const safe=safeExplorationPose(actual,cameraAnchor,stage.height,stage.cameraVolumes,cam.fov);
  if(safe!==actual){eye.fromArray(safe.eye);look.fromArray(safe.focus);}
 }
 if(boatCameraSafety&&ease<1&&eye.distanceToSquared(targetEye)>1e-12){
  const actual={eye:eye.toArray(),focus:look.toArray(),fov:cam.fov};
  const safe=safeBoatExplorationPose(actual,cameraAnchor,boatCameraSubjects,stage.height,true);
  if(safe!==actual){eye.fromArray(safe.eye);look.fromArray(safe.focus);}
 }
 cam.position.copy(eye);cam.lookAt(look);first=false;
 if(skirmish?.slots.length>1)for(const {actor} of skirmish.slots)if(actor!==foe)actor.updateView?.(cam.position);
 if(skirmish&&foe?.updateView){const view=foe.updateView(cam.position);if(frameProbe)game.dataset.foeView=view;}else if(frameProbe)delete game.dataset.foeView;
 const lensShift=storyCameraAnchor?portraitCenterShift(cam,pose,storyCameraAnchor,storyCameraAnchor.y,true):portraitCenterShift(cam,pose,hero,ground+.7,explorationFrame);
 applyWalkingLens(cam,pose.shiftX??lensShift);
 if(frameProbe){
  cam.updateMatrixWorld();
  game.dataset.portraitLens=(pose.shiftX??lensShift).toFixed(3);
  if(cameraSafety)game.dataset.cameraClearance=JSON.stringify({clear:isExplorationEyeClear(eye.toArray(),cameraAnchor,stage.height,stage.cameraVolumes),eye:eye.toArray(),focus:look.toArray()});else delete game.dataset.cameraClearance;
  if(boatCameraSafety)game.dataset.boatCameraClearance=JSON.stringify({clear:boatCameraSubjects.every(p=>isExplorationEyeClear(eye.toArray(),p,stage.height)),eye:eye.toArray(),focus:look.toArray()});else delete game.dataset.boatCameraClearance;
  if((roadsideFrame||zone==='bridge-village'||zone==='east-port'||zone==='woodwork-village'||forestLocalZone(zone))&&explorationFrame){game.dataset.roadCameraWeight=(roadsideFrame?.weight??1).toFixed(3);game.dataset.fieldCamera=JSON.stringify({eye:cam.position.toArray(),focus:look.toArray(),fov:cam.fov,aspect:cam.aspect});}
  if(skirmish){game.dataset.battleCamera=JSON.stringify({eye:cam.position.toArray(),focus:look.toArray(),fov:cam.fov,aspect:cam.aspect,shiftX:pose.shiftX??0});}
  const ndc=walkAnchor.set(display.x,floor+.7,display.z).project(cam);
  game.dataset.portraitHeroNdc=ndc.x.toFixed(3);
  if(cameraSafety)game.dataset.explorationHeroNdc=JSON.stringify([ndc.x,ndc.y,ndc.z]);else delete game.dataset.explorationHeroNdc;
 }
 if(scene.userData.regionalFoliageFocus){
  const q=windChildrenShot?windEntrance.focus:display;walkAnchor.set(q.x,(windChildrenShot?stage.height(q.x,q.z):floor)+.72,q.z);
  const opponent=skirmish&&foe?new T.Vector3(foe.root.position.x,foe.root.position.y+(skirmish.boss?1.15:skirmish.stoneBoss?1.25:skirmish.windBoss?2.1:enemySpriteSpec(skirmish.kind).height*.48),foe.root.position.z):null;
  const ritual=forestVision?.kind==='flower-contract',tree=ritual?new T.Vector3(0,stage.height(0,-2.1)+1.4,-2.1):null;
  const companion=ritual?new T.Vector3(FOREST_WOODCUTTER_MARKER.x,stage.height(FOREST_WOODCUTTER_MARKER.x,FOREST_WOODCUTTER_MARKER.z)+.8,FOREST_WOODCUTTER_MARKER.z):skirmish&&partyRig?.root.visible?partyRig.root.position.clone().add(new T.Vector3(0,.75,0)):null;
  for(const update of scene.userData.regionalFoliageFocus)update(walkAnchor,cam.position,tree??opponent,companion,Boolean(skirmish||ritual));
 }
 const sceneClock=(now-start)/1000;
 scene.userData.foregroundClock=now/1000;
 const storyFocus=windChildrenShot?windEntrance.focus:display;
 scene.userData.foregroundTargets=[storyFocus,skirmish&&foe?{x:foe.root.position.x,z:foe.root.position.z}:earthEmergence||earthAwake&&talk&&!earthResolved?GUARDIAN_AT:windEntrance?.kind==='after'&&!windChildrenShot?windEntrance.at:null,...conversationForegroundTargets(scene,talk,partyRig,skirmish),...(forestVision?.kind==='flower-contract'?[{x:0,z:-2.1},FOREST_WOODCUTTER_MARKER]:[])].filter(Boolean);
 stage.updateCaveOcclusion?.(scene.userData.foregroundClock,cam,scene.userData.foregroundTargets);
 stage.updateRoadPuddle?.(reduce?0:sceneClock);
 stage.moonShellGlints?.update(sceneClock,hero,handled,reduce,cinema==='off'&&!skirmish&&!battleLoading&&!connection&&!boatFrame&&!lakeRooms.active);
 if(transfer&&zone==='valley'&&cinema==='off')transfer.update(13+sceneClock,mizuchiResolved?(connection?.route.mirror?.96:.16):0,reduce);
 stage.updateWaterStrike?.(skirmish?.boss&&['enemy','guard'].includes(skirmish.state.mode)&&enemyArtAttacks(skirmish.state.enemyAction)?skirmish.t-skirmish.state.phaseAt:-Infinity,skirmish?.boss?campaignBattleTiming[skirmish.state.mode]?.impact:0,{x:MIZUCHI_POOL.x,z:MIZUCHI_POOL.z+1.05},hero,streamY(MIZUCHI_POOL.x),ground,reduce);
 stage.updateGuardian?.(sceneClock,display,Boolean(skirmish?.stoneBoss),bondSince?(now-bondSince)/1000:Infinity,reduce,skirmish?.stoneBoss&&['enemy','guard'].includes(skirmish.state.mode)&&enemyArtAttacks(skirmish.state.enemyAction)?(skirmish.t-skirmish.state.phaseAt-campaignBattleTiming[skirmish.state.mode].impact)/1000:-Infinity,earthEmergence?.age??-Infinity,earthAwake);
 stage.updateMizuchi?.(sceneClock,display,skirmish?.boss?0:mizuchiReveal(mizuchiSeen,mizuchiSince?now-mizuchiSince:Infinity,reduce),reduce,bondSince?(now-bondSince)/1000:Infinity);
 stage.setInnerVessel?.(innerSail,innerVesselDock,Boolean(windStoryFlags&WIND_FLAGS.bond),innerMooring,Boolean(skirmish?.event.sea));
 stage.update(reduce?0:sceneClock,opened,cam,storyFocus,gateStory,reduce?(gateStory==='unmet'?.65:sceneClock):sceneClock,heldTea,zone==='lake'&&cinema==='off'?sceneClock:undefined,Boolean(talk||statusPanel.open||lakeRooms.active||connection||voyage||showIsland||millShot||cinema!=='off'||skirmish||battleLoading||windEntrance||earthEmergence||earthSceneFade),mizuchiResolved,boatFrame?.boat,zone==='valley'?{thanked,teaState,paused:Boolean(talk||teaAction||statusPanel.open||cinema!=='off'||connection||skirmish),npcPartner:talk?.npcId,reduce}:undefined);
 if(frameProbe&&zone==='valley'&&stage.elderRoutineStatus)game.dataset.elderLife=JSON.stringify(stage.elderRoutineStatus());
 updateNpcFacing(scene,display,talk?.npcId,dt,reduce);
 if(frameProbe&&stage.roadFacingSnapshot)game.dataset.roadFacing=JSON.stringify(stage.roadFacingSnapshot());else if(frameProbe)delete game.dataset.roadFacing;
 if(forestRitual&&bondSince)forestRitual.update((now-bondSince)/1000,hero,reduce);
 if(forestVision)forestVision.update((now-forestVisionSince)/1000,reduce);
 if(stage.forestAtmosphere){stage.forestAtmosphere.setHandled(handled);stage.forestAtmosphere.update(dt,sceneClock,hero,reduce);if(frameProbe)game.dataset.forestAtmosphere=JSON.stringify(stage.forestAtmosphere.snapshot());if(frameProbe&&zone==='forest-sanctum')game.dataset.forestForesterReady=String(stage.forestForesterReady?.()??true);}else if(frameProbe)delete game.dataset.forestAtmosphere;
 stage.localCastShadow?.(hero,String(earthResolved));
 if(actorShadowTrial){
  const on=actorShadowRequested&&zone==='field'&&cinema==='off'&&!skirmish&&!battleLoading&&!connection&&!boatFrame&&scene.userData.localDirectionalShadow?.actorReceivers>0&&hero3d?.root.visible;
  if(on)actorShadowTrial.update(renderer,[hero3d.root,partyRig?.root].filter(Boolean),hero3d.root.position,now);
  else actorShadowTrial.uniforms.actorCastReady.value=0;
  if(frameProbe)game.dataset.actorShadow=JSON.stringify({...actorShadowTrial.info,ready:!!actorShadowTrial.uniforms.actorCastReady.value});
 }
 if(frameProbe){const q=scene.userData.localDirectionalShadow;game.dataset.localShadow=q?JSON.stringify({area:q.area,casters:q.casters,receivers:q.receivers,terrainSources:q.terrainSources,terrainMask:q.terrainMask,updates:q.updates,map:!!q.light.shadow.map,matrixValid:q.light.shadow.matrix.elements.every(Number.isFinite),mapSize:q.mapSize}):'off';}
 const windAmbience=zone==='world'&&inWindRegion(hero);
 sound.update(windAmbience?toWindAtlas(listen):listen,viewYaw,opened,sceneClock,windAmbience?'windfield':zone,skirmish ? .18:1);
 const s=teaAction||connection||skirmish||voyage||earthEmergence||earthSceneFade||earthCutaway?null:actionTarget();
 if(talk){const subjects=windChildrenShot?windEntrance.points.map(p=>({...p,y:stage.height(p.x,p.z),height:1.1,radius:.35})):[!earthCutaway&&{x:display.x,y:floor,z:display.z}];const elder=zone==='valley'?stage.castPositions?.find(p=>p[3]===(talk.npcId??s?.id)):null;const person=(elder?{x:elder[0],z:elder[1]}:null)??stage.residentPositions?.get(talk.npcId??s?.id)??EARTH_RESIDENTS.find(p=>zone==='earth'&&p.id===(talk.npcId??s?.id))??((talk.npcId??s?.id)==='tenyo-shirotae'?SHIROTAE_POSITION:(talk.npcId??s?.id)==='tenyo-kyubi'?{...KYUBI_POSITION,height:1.65,radius:.85}:null);if(person&&Number.isFinite(person.x))subjects.push({x:person.x,y:zone==='valley'?surfaceHeight(person.x,person.z,cellSize):stage.height(person.x,person.z),z:person.z,...(person.height?{height:person.height,radius:person.radius}:{})});if((talk.npcId??s?.id)==='tenyo-kyubi'&&partyRig?.root.visible){const q=partyRig.root.position;subjects.push({x:q.x,y:q.y,z:q.z,height:SHIROTAE_MODEL.height+.13,radius:.36});}if(zone==='clay'&&earthAwake&&!earthResolved)subjects.push({x:GUARDIAN_AT.x,y:stage.height(GUARDIAN_AT.x,GUARDIAN_AT.z),z:GUARDIAN_AT.z,height:3,radius:1.2});if(zone==='lake'&&lookMizuchi)subjects.push({x:MIZUCHI_POOL.x,y:streamY(MIZUCHI_POOL.x),z:MIZUCHI_POOL.z,height:2.8,radius:2});if(windEntrance&&!windChildrenShot)subjects.push({x:windEntrance.event.x,y:battleFloor(windEntrance.event.x,windEntrance.event.z),z:windEntrance.event.z,height:3.5,radius:1.8});if(earthCutaway)subjects.push({x:EARTH_DISPLAY_BELL.x,y:stage.height(EARTH_DISPLAY_BELL.x,EARTH_DISPLAY_BELL.z),z:EARTH_DISPLAY_BELL.z-1,height:1.8,radius:1.2});placeDialogue($('story'),game,cam,subjects,walkAnchor,showIsland?['bottom']:undefined);}
 const visible=cinema==='off'&&!forestAftermath&&!forestResume&&!statusPanel.open&&!talk&&!teaAction&&!connection&&!skirmish&&!battleLoading&&!windEntrance&&!shrineRetreat&&!voyage&&!earthMovie&&!earthEmergence&&!earthSceneFade&&!earthCutaway;
 updateFieldCompass(zone,visible&&explorationFrame&&!debugConfig,cam.position,look);
 const flagIds=zone==='valley'?valleyMarkers(hero,{story:openingStory,state:gateStory,tea:teaState,visible}):[];
 flags.update(flagIds,s?.id);
 if(gardenFlag){
  const show=zone==='valley'&&visible&&Boolean(s?.crop);
  if(show)gardenFlag.root.children[0].position.set(s.x,surfaceHeight(s.x,s.z,cellSize)+(s.crop==='taro'?1.02:s.crop==='eggplant'?.88:.66),s.z);
  gardenFlag.update(show?['crop']:[],s?.id);
 }
 const fieldIds=[];
 if(zone==='field'&&visible){
  if(markerNear(hero,FIELD_OVERLOOK,MARK_REACH.foothill))fieldIds.push('coast');
  for(const [id,l] of foothillLootMarkers)if(!handled.includes(id)&&Math.hypot(hero.x-l.x,hero.z-l.z)<2.5)fieldIds.push(id);
 }
 fieldFlags.update(fieldIds,s?.id);
 lakeFlags.update(zone==='lake'&&visible?[[OBSERVE,'flow'],[PIER_LOOK,'pier-boat'],[MIZUCHI_LOOK,'mizuchi-pool'],...(lakeCrossed?[[FAR_LOOK,'boat-return']]:[])].filter(([p,id])=>markerNear(hero,p,MARK_REACH.lake)&&(id==='pier-boat'?onPier(hero.x,hero.z):id==='boat-return'?onFarPier(hero.x,hero.z):true)).map(([,id])=>id):[],s?.id);
 worldFlags.update(zone==='world'&&visible?[...(fieldNatureMarker(hero)?['wind-stone']:[]),...(lakeCrossed&&markerNear(hero,EARTH_WORLD_CRACK,MARK_REACH.world)?['earth-crack']:[]),...(!handled.includes('wind-cape-chest')&&Math.hypot(hero.x-LOOT['wind-cape-chest'].x,hero.z-LOOT['wind-cape-chest'].z)<2.5?['wind-cape-chest']:[])]:[],s?.id);
 const shoreMarker=zone==='world'?(innerSail?innerArrival()?.id==='shore'?innerArrival():null:boardTarget()?.id==='shore-dock'?innerMooring:null):null;
 if(shoreMarker){const q=toContinuousWorld(innerSail?shoreMarker.board:shoreMarker.berth);windFlags.root.children.at(-1).position.set(q.x,innerSail?stage.height(q.x,q.z)+1.36:-.3+3.4,q.z);}
 const visibleWindMarkers=innerSail?(innerArrival()?[innerMarker(innerArrival())]:[]):(zone==='bridge-village'||zone==='east-port'||zone==='woodwork-village'||forestLocalZone(zone))?windMarkers(hero,zone,handled,stage.residentPositions):zone==='windfield'?windMarkers(hero):zone==='world'&&inWindRegion(hero)?windMarkers(toWindAtlas(hero)):[];
 if(!innerSail&&(windStoryFlags&WIND_FLAGS.bond)){
  for(let i=visibleWindMarkers.length-1;i>=0;i--)if(['wind-dock','forest-dock','shore-dock'].includes(visibleWindMarkers[i]))visibleWindMarkers.splice(i,1);
  const board=boardTarget();if(board)visibleWindMarkers.push(board.id);
 }
 if(shoreMarker&&!visibleWindMarkers.includes('shore-dock'))visibleWindMarkers.push('shore-dock');
 if(zone==='bridge-village'||zone==='east-port')for(const marker of windFlags.root.children){const p=stage.residentPositions?.get(marker.name.slice('inspect-mark-'.length));if(p)marker.position.set(p.x,stage.height(p.x,p.z)+(p.child?1.43:1.72),p.z);}
 windFlags.update(visible?visibleWindMarkers:[],s?.id,(zone==='bridge-village'||zone==='east-port'||zone==='woodwork-village'||forestLocalZone(zone))?1:3-2*(roadsideFrame?.weight??0));
 earthFlags.update(isEarthZone(zone)&&visible?(zone==='earth'?[...EARTH_RESIDENTS.map(p=>[p,p.id]),[EARTH_CRACK_LOOK,'earth-crack']]:zone==='clay'?[...(earthResolved?[[GUARDIAN_LOOK,'earth-guardian']]:[]),[CLAY_SITE,'clay-site'],[CLAY_WORKSITE,'clay-worksite'],[CLAY_TRACE,'clay-trace'],...CLAY_CACHES.filter(p=>!handled.includes(p.id)).map(p=>[p,p.id])]:[]).filter(([p])=>markerNear(hero,p,p.asset?Math.max(p.r,1.60):MARK_REACH.earth)).map(([,id])=>id):[],s?.id);
 const shrineIds=zone==='tenyo'&&visible?shrineMarkers(hero,!hasShirotae(),stage.kyubiPresent?.()===true).filter(id=>id!=='shirotae'||stage.shirotae?.isReady()):[];
 shrineFlags.update(shrineIds,s?.id);
 if(frameProbe){game.dataset.shirotaeFlags=String(shirotaeFlags);game.dataset.windStoryFlags=String(windStoryFlags);game.dataset.partyShirotae=hasShirotae()?JSON.stringify({...shirotaeProgress,ready:partyRig?.isReady()}):'none';game.dataset.voyage=voyage?'sailing':lakeCrossed?'crossed':'waiting';game.dataset.innerSail=innerSail?JSON.stringify(innerSail):'ashore';game.dataset.innerVesselDock=innerVesselDock;game.dataset.innerMooring=innerMooring?JSON.stringify({berth:innerMooring.berth,board:innerMooring.board}):'none';game.dataset.farStone=String(farStoneSeen);game.dataset.earthResolved=String(earthResolved);game.dataset.earthSeen=String(earthSeen);game.dataset.earthBell=String(earthBell);game.dataset.earthBriefed=String(earthBriefed);game.dataset.questInstruments=bondInstruments({mizuchiResolved,earthResolved,windFlags:windStoryFlags,handled}).map(x=>x.id).join(',');}
 islandFlags.update(zone==='island'&&visible?Object.values(ISLAND_LANDMARKS).filter(p=>markerNear(hero,p.at,MARK_REACH.island)).map(p=>p.id):[],s?.markerId??s?.id);
 if(frameProbe){game.dataset.markers=flagIds.join(',');game.dataset.worldMarkers=worldFlags.root.children.filter(n=>worldFlags.root.visible&&n.visible).map(n=>n.name).join(',');game.dataset.windMarkers=windFlags.root.children.filter(n=>windFlags.root.visible&&n.visible).map(n=>n.name).join(',');}
 $('nearby-call').hidden=!(openingStory&&cinema==='off'&&!talk&&gateStory==='unmet'&&s?.id==='farmer');
 if(frameProbe){game.dataset.fuujinLearned=String(fuujinLearned(handled));game.dataset.hermitReady=String(lakeRooms.active==='fuujin-hermit');game.dataset.warajiRumor=String(handled.includes(FOREST_WARAJI.rumor));game.dataset.windSwayTime=(stage.windTime?.value??0).toFixed(2);game.dataset.windAir=JSON.stringify(stage.windAirSnapshot?.()??{dust:0,leaves:0});game.dataset.windSafe=String(zone==='world'?(worldUsesWindEncounters(hero,Boolean(windStoryFlags&WIND_FLAGS.bond))?windEncounterSafe(toWindAtlas(hero)):isOverlandEncounterSafe(hero,earthResolved,Boolean(windStoryFlags&WIND_FLAGS.bond))):zone==='windfield'?windEncounterSafe(hero):(zone==='bridge-village'||zone==='east-port'||zone==='woodwork-village'));game.dataset.roadResidents=String(stage.windRoadReady?.()??0);game.dataset.roadWallet=String(money);game.dataset.roadHp=String(combatVitals.hp);game.dataset.roadMp=String(combatVitals.mp);game.dataset.roadDumpling=String(countItem(combatVitals,'bag','dumpling'));game.dataset.roadChest=String(handled.includes('wind-cape-chest'));game.dataset.footY=ground.toFixed(3);game.dataset.heroX=hero.x.toFixed(3);game.dataset.heroZ=hero.z.toFixed(3);}
 if(s?.id==='host')arrived=true;
 game.dataset.yaw=viewYaw.toFixed(3);game.dataset.x=hero.x.toFixed(2);game.dataset.z=hero.z.toFixed(2);game.dataset.at=s?.id??'';game.dataset.arrived=arrived?'true':'false';
 const paceWind=(zone==='windfield'||zone==='world'&&inWindRegion(hero))&&!skirmish;if(!paceWind)windPacer.reset();
 const drawn=!paceWind||windPacer.ready();
 if(drawn){if(variant==='ink'&&inkPass)inkPass(scene,cam);else renderer.render(scene,cam);if(paceWind){windPacer.submitted();if(frameProbe)game.dataset.windDrawn=String((Number(game.dataset.windDrawn)||0)+1);}}
 if(perfHUD){
  perfHUD.setVisible(cinema==='off'&&!lakeRooms.active);
  const targets=[],staticTarget=scene.userData.localDirectionalShadow?.light?.shadow?.map,actorImage=actorShadowTrial?.uniforms.actorCastDepth.value?.image;
  // RGBA8 color (4 B) + a conservatively 32-bit depth attachment (4 B).
  // This describes shadow targets only, not device/GPU total usage.
  if(staticTarget)targets.push({kind:'scenery',width:staticTarget.width,height:staticTarget.height,bytesPerPixel:staticTarget.depthBuffer?8:4});
  if(actorImage?.width&&actorImage?.height)targets.push({kind:'actors',width:actorImage.width,height:actorImage.height,bytesPerPixel:8});
  const measured=perfHUD.sample(now,{drawn,actorShadowActive:!!actorShadowTrial?.uniforms.actorCastReady.value,shadowTargets:renderer.isSoftware?null:targets});
  if(measured)game.dataset.perfMetrics=JSON.stringify(measured);
 }

 // Protect current party positions using the existing shared screen-space
 // subject projection. This does not alter either pose or the battle camera.
 if(brushFrame?.storm){
  const partySubjects=[
   skirmish.state.hizuki>0&&hero3d.root.visible?{...hero3d.root.position,height:1.73,radius:.43}:null,
   skirmish.state.white>0&&partyRig?.root.visible?{...partyRig.root.position,height:SHIROTAE_MODEL.height+.13,radius:.36}:null
  ].filter(Boolean);
  brushFrame.storm.allies=partySubjects;brushFrame.storm.inspect=Boolean(frameProbe);
 }
 if(brushFrame&&skirmish?.state.mode==='attack'&&SWORD_ARTS[skirmish.state.swordArt])brushFrame.swordTint=SWORD_ARTS[skirmish.state.swordArt].tint;
 const fxPainted=leapBrush.paint(brushFrame,cam);
 if(frameProbe){
  game.dataset.leapSlash=fxPainted?brushFrame.cue.slash.toFixed(3):'0';
  game.dataset.leapHitFx=fxPainted?brushFrame.cue.hit.toFixed(3):'0';
  game.dataset.criticalFx=fxPainted&&brushFrame.criticalCue?brushFrame.criticalCue.opacity.toFixed(3):'0';
  game.dataset.artTint=fxPainted?brushFrame.art?.tint??brushFrame.swordTint??'': '';
  game.dataset.paperFlight=fxPainted&&brushFrame.paper?.from?'true':'false';
  game.dataset.fuujinFlight=fxPainted&&brushFrame.windBlade?'true':'false';
  game.dataset.flowerStorm=fxPainted&&brushFrame.storm?String(brushFrame.storm.points.length):'0';
 }
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
