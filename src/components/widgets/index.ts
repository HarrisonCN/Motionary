export type { SearchProvider, SearchResult } from './search-field';
import { defineTextarea, type UsaTextareaElement } from './textarea';
import { defineSearchField, type UsaSearchFieldElement } from './search-field';
import { defineFormStepper, type UsaFormStepperElement } from './form-stepper';
export type { FormChoice } from './form-options';
export type { FormIssue } from './validation-summary';
import { defineSelect, type UsaSelectElement } from './select';
import { defineCombobox, type UsaComboboxElement } from './combobox';
import { defineMultiSelect, type UsaMultiSelectElement } from './multi-select';
import { defineEclipseToggle, type UsaEclipseToggleElement } from './eclipse-toggle';
import { defineHueOrbit, type UsaHueOrbitElement } from './hue-orbit';
import { defineNotchSlider, type UsaNotchSliderElement } from './notch-slider';
import { defineBulgeVolume, type UsaBulgeVolumeElement } from './bulge-volume';
import { defineCopyButton, type UsaCopyButtonElement } from './copy-button';
import { defineTileRelay, type UsaTileRelayElement } from './tile-relay';
import { defineSquishKey, type UsaSquishKeyElement } from './squish-key';
import { defineSixDotOrbit, type UsaSixDotOrbitElement } from './six-dot-orbit';
import { defineCenterBars, type UsaCenterBarsElement } from './center-bars';
import { defineQuarterRing, type UsaQuarterRingElement } from './quarter-ring';
import { defineTriplePulse, type UsaTriplePulseElement } from './triple-pulse';
import { defineBreathOrb, type UsaBreathOrbElement } from './breath-orb';
import { defineThreeDotBounce, type UsaThreeDotBounceElement } from './three-dot-bounce';
import { defineInfinityLoop, type UsaInfinityLoopElement } from './infinity-loop';
import { defineSweepLines, type UsaSweepLinesElement } from './sweep-lines';
import { defineWifiSignal, type UsaWifiSignalElement } from './wifi-signal';
import { defineTextReveal, type UsaTextRevealElement } from './text-reveal';
import { defineJellyButton, type UsaJellyButtonElement } from './jelly-button';
import { defineBounceButton, type UsaBounceButtonElement } from './bounce-button';
import { defineTadaButton, type UsaTadaButtonElement } from './tada-button';
import { defineGrooveToggle, type UsaGrooveToggleElement } from './groove-toggle';
import { defineCartBadge, type UsaCartBadgeElement } from './cart-badge';
import { defineChipInput, type UsaChipInputElement } from './chip-input';
import { definePlanPicker, type UsaPlanPickerElement } from './plan-picker';
import { defineAlignSwitch, type UsaAlignSwitchElement } from './align-switch';
import { defineElasticSlider, type UsaElasticSliderElement } from './elastic-slider';
import { defineCodeShake, type UsaCodeShakeElement } from './code-shake';
import { defineStrengthMeter, type UsaStrengthMeterElement } from './strength-meter';
import { defineStepTrack, type UsaStepTrackElement } from './step-track';
import { defineElasticAccordion, type UsaElasticAccordionElement } from './elastic-accordion';
import { defineSquishIndicator, type UsaSquishIndicatorElement } from './squish-indicator';
import { defineSidebar, type UsaSidebarElement } from './sidebar';
import { defineScrollspy, type UsaScrollspyElement } from './scrollspy';
import { definePricing, type UsaPricingElement } from './pricing';
import { defineAnnouncementBar, type UsaAnnouncementBarElement } from './announcement-bar';
import { defineStickyCta, type UsaStickyCtaElement } from './sticky-cta';
import { defineBento, type UsaBentoElement } from './bento';
import { defineEmptyState, type UsaEmptyStateElement } from './empty-state';
import { defineLightbox, type UsaLightboxElement } from './lightbox';
import { defineDataTable, type UsaDataTableElement } from './data-table';
import { defineFilterChips, type UsaFilterChipsElement } from './filter-chips';
import { defineHotspots, type UsaHotspotsElement } from './hotspots';
import { defineFanCarousel, type UsaFanCarouselElement } from './fan-carousel';
import { defineExpandCards, type UsaExpandCardsElement } from './expand-cards';
import { defineJsonViewer, type UsaJsonViewerElement } from './json-viewer';
import { defineScrollVelocity, type UsaScrollVelocityElement } from './scroll-velocity';
import { defineHorizontalScroll, type UsaHorizontalScrollElement } from './horizontal-scroll';
import { defineImageTrail, type UsaImageTrailElement } from './image-trail';
import { defineHoverRevealList, type UsaHoverRevealListElement } from './hover-reveal-list';
import { defineLiquidGlass, type UsaLiquidGlassElement } from './liquid-glass';
import { definePathMotion, type UsaPathMotionElement } from './path-motion';
import { defineCutReveal, type UsaCutRevealElement } from './cut-reveal';
import { defineSearchBar, type UsaSearchBarElement } from './search-bar';
import { defineSubscribe, type UsaSubscribeElement } from './subscribe';
import { defineDownloadButton, type UsaDownloadButtonElement } from './download-button';
import { defineRevealFooter, type UsaRevealFooterElement } from './reveal-footer';
import { defineShapeDivider, type UsaShapeDividerElement } from './shape-divider';
import { defineScrollCue, type UsaScrollCueElement } from './scroll-cue';
import { defineVirtualList, type UsaVirtualListElement } from './virtual-list';
import { defineInfiniteScroll, type UsaInfiniteScrollElement } from './infinite-scroll';
import { defineContextMenu, type UsaContextMenuElement } from './context-menu';
import { defineSplitPane, type UsaSplitPaneElement } from './split-pane';
import { defineDesktopWindows, type UsaDesktopWindowsElement } from './desktop-windows';
import { defineStackSlider, type UsaStackSliderElement } from './stack-slider';
import { defineMorphCard, type UsaMorphCardElement } from './morph-card';
import { defineScrollZoom, type UsaScrollZoomElement } from './scroll-zoom';
import { defineScrollBg, type UsaScrollBgElement } from './scroll-bg';
import { defineImageTunnel, type UsaImageTunnelElement } from './image-tunnel';
import { defineOrbitGallery, type UsaOrbitGalleryElement } from './orbit-gallery';
import { defineClothesline, type UsaClotheslineElement } from './clothesline';
import { defineElasticFrame, type UsaElasticFrameElement } from './elastic-frame';
import { defineBorderBeam, type UsaBorderBeamElement } from './border-beam';
import { defineProgressTabs, type UsaProgressTabsElement } from './progress-tabs';
import { defineCodeTabs, type UsaCodeTabsElement } from './code-tabs';
import { defineHelpfulVote, type UsaHelpfulVoteElement } from './helpful-vote';
import { defineShareButton, type UsaShareButtonElement } from './share-button';
import { defineInlineEdit, type UsaInlineEditElement } from './inline-edit';
import { defineTagCloud, type UsaTagCloudElement } from './tag-cloud';
import { defineHeatmap, type UsaHeatmapElement } from './heatmap';
import { defineDonutChart, type UsaDonutChartElement } from './donut-chart';
import { defineSortableList, type UsaSortableListElement } from './sortable-list';
import { defineZoomLens, type UsaZoomLensElement } from './zoom-lens';
import { defineRatingBars, type UsaRatingBarsElement } from './rating-bars';
import { defineChecklist, type UsaChecklistElement } from './checklist';
import { defineMeteors, type UsaMeteorsElement } from './meteors';
import { defineConnectBeam, type UsaConnectBeamElement } from './connect-beam';
import { defineRetroGrid, type UsaRetroGridElement } from './retro-grid';
import { defineOrbitRings, type UsaOrbitRingsElement } from './orbit-rings';
import { defineLetterSwap, type UsaLetterSwapElement } from './letter-swap';
import { defineRippleGrid, type UsaRippleGridElement } from './ripple-grid';
import { defineTour, type UsaTourElement } from './tour';
import { defineSignaturePad, type UsaSignaturePadElement } from './signature-pad';
import { defineWheelPicker, type UsaWheelPickerElement } from './wheel-picker';
import { defineMentionInput, type UsaMentionInputElement } from './mention-input';
import { defineEmojiPicker, type UsaEmojiPickerElement } from './emoji-picker';
import { defineCommentThread, type UsaCommentThreadElement } from './comment-thread';
import { defineDiffViewer, type UsaDiffViewerElement } from './diff-viewer';
import { defineLineChart, type UsaLineChartElement } from './line-chart';
import { defineFunnelChart, type UsaFunnelChartElement } from './funnel-chart';
import { defineTreemap, type UsaTreemapElement } from './treemap';
import { defineGantt, type UsaGanttElement } from './gantt';
import { defineWaffleChart, type UsaWaffleChartElement } from './waffle-chart';
import { defineSplitFlap, type UsaSplitFlapElement } from './split-flap';
import { defineScratchCard, type UsaScratchCardElement } from './scratch-card';
import { definePageFlip, type UsaPageFlipElement } from './page-flip';
import { defineCircularText, type UsaCircularTextElement } from './circular-text';
import { definePixelTransition, type UsaPixelTransitionElement } from './pixel-transition';
import { defineMagnetLines, type UsaMagnetLinesElement } from './magnet-lines';
import { defineTextPressure, type UsaTextPressureElement } from './text-pressure';
import { defineShuffleGrid, type UsaShuffleGridElement } from './shuffle-grid';
import { defineIcon, type UsaIconElement } from './icon';
import { defineIconPicker, type UsaIconPickerElement } from './icon-picker';
import { defineRadialMenu, type UsaRadialMenuElement } from './radial-menu';
import { defineHoverCard, type UsaHoverCardElement } from './hover-card';
import { defineToggleGroup, type UsaToggleGroupElement } from './toggle-group';
import { defineTimePicker, type UsaTimePickerElement } from './time-picker';
import { defineColorSwatches, type UsaColorSwatchesElement } from './color-swatches';
import { defineCalendarStrip, type UsaCalendarStripElement } from './calendar-strip';
import { defineComparisonTable, type UsaComparisonTableElement } from './comparison-table';
import { defineRadialBars, type UsaRadialBarsElement } from './radial-bars';
import { defineBarRace, type UsaBarRaceElement } from './bar-race';
import { defineBulletChart, type UsaBulletChartElement } from './bullet-chart';
import { defineSlopeChart, type UsaSlopeChartElement } from './slope-chart';
import { defineDotPlot, type UsaDotPlotElement } from './dot-plot';
import { defineMicro, type UsaMicroElement } from './micro-wrap';
import { defineMicroSwitch, type UsaMicroSwitchElement } from './micro-switch';
import { defineMicroCheckbox, type UsaMicroCheckboxElement } from './micro-checkbox';
import { defineMicroInput, type UsaMicroInputElement } from './micro-input';
import { defineMicroButton, type UsaMicroButtonElement, type MicroButtonState } from './micro-button';
import { defineMicroSlider, type UsaMicroSliderElement } from './micro-slider';
import { defineMicroSegmented, type UsaMicroSegmentedElement } from './micro-segmented';
import { defineMicroStepper, type UsaMicroStepperElement } from './micro-stepper';
import { defineSpringLike, type UsaSpringLikeElement } from './spring-like';
import { defineSpringRating, type UsaSpringRatingElement } from './spring-rating';
import { defineSpringCopy, type UsaSpringCopyElement } from './spring-copy';
import { defineSpringTags, type UsaSpringTagsElement } from './spring-tags';
import { defineSpringCode, type UsaSpringCodeElement } from './spring-code';
import { defineSpringList, type UsaSpringListElement } from './spring-list';
import { defineSpringSwipe, type UsaSpringSwipeElement } from './spring-swipe';
import { defineSpringToasts, type UsaSpringToastsElement, type SpringToastOptions } from './spring-toasts';
import { defineSpringAccordion, type UsaSpringAccordionElement } from './spring-accordion';
import { defineSpringCounter, type UsaSpringCounterElement } from './spring-counter';
import { defineSpringCollapse, type UsaSpringCollapseElement } from './spring-collapse';
import { defineReadMore, type UsaReadMoreElement } from './read-more';
import { defineSpringSheet, type UsaSpringSheetElement } from './spring-sheet';
import { defineSpringPager, type UsaSpringPagerElement } from './spring-pager';
import { defineElasticScroll, type UsaElasticScrollElement } from './elastic-scroll';
import { defineSpringStack, type UsaSpringStackElement } from './spring-stack';
import { defineSpringPip, type UsaSpringPipElement } from './spring-pip';
import { defineSpringIsland, type UsaSpringIslandElement } from './spring-island';
import { defineSpringPeek, type UsaSpringPeekElement } from './spring-peek';
import { defineSpringScrollbar, type UsaSpringScrollbarElement } from './spring-scrollbar';
import { defineSlideConfirm, type UsaSlideConfirmElement } from './slide-confirm';
import { defineSpringChain, type UsaSpringChainElement } from './spring-chain';
import { defineFlingMarquee, type UsaFlingMarqueeElement } from './fling-marquee';
import { defineFlingRuler, type UsaFlingRulerElement } from './fling-ruler';
import { defineFlingDial, type UsaFlingDialElement } from './fling-dial';
import { defineSpringGrid, type UsaSpringGridElement } from './spring-grid';
import { defineChatHead, type UsaChatHeadElement } from './chat-head';
import { defineFlingTabs, type UsaFlingTabsElement } from './fling-tabs';
import { defineSwingSign, type UsaSwingSignElement } from './swing-sign';
import { defineAsciiPrint, type UsaAsciiPrintElement } from './ascii-print';
import { defineDitherGradient, type UsaDitherGradientElement } from './dither-gradient';
import { defineFlashlightTabs, type UsaFlashlightTabsElement } from './flashlight-tabs';
import { defineEdgeGlow, type UsaEdgeGlowElement } from './edge-glow';
import { defineContentsIsland, type UsaContentsIslandElement } from './contents-island';
import { defineStretchDots, type UsaStretchDotsElement } from './stretch-dots';
import { defineInkSwitch, type UsaInkSwitchElement } from './ink-switch';
import { defineBloomToggle, type UsaBloomToggleElement } from './bloom-toggle';
import { defineRockerSwitch, type UsaRockerSwitchElement } from './rocker-switch';
import { defineLeafTabs, type UsaLeafTabsElement } from './leaf-tabs';
import { defineTideProgress, type UsaTideProgressElement } from './tide-progress';
import { definePebbleRating, type UsaPebbleRatingElement } from './pebble-rating';
import { defineDominoRow, type UsaDominoRowElement } from './domino-row';
import { defineFlipCoin, type UsaFlipCoinElement } from './flip-coin';
import { defineElasticString, type UsaElasticStringElement } from './elastic-string';
import { defineMergeDrops, type UsaMergeDropsElement } from './merge-drops';
import { defineJellyCube, type UsaJellyCubeElement } from './jelly-cube';
import { defineScrubWave, type UsaScrubWaveElement } from './scrub-wave';
import { defineZoomSlider, type UsaZoomSliderElement } from './zoom-slider';
import { definePaperPlane, type UsaPaperPlaneElement } from './paper-plane';
import { defineBellToggle, type UsaBellToggleElement } from './bell-toggle';
import { defineTristateCheck, type UsaTristateCheckElement } from './tristate-check';
import { defineTalkBuddy, type UsaTalkBuddyElement } from './talk-buddy';
import { definePeekBuddy, type UsaPeekBuddyElement } from './peek-buddy';
import { defineFloatBubbles, type UsaFloatBubblesElement } from './float-bubbles';
import { definePeelCard, type UsaPeelCardElement } from './peel-card';
import { defineTileToss, type UsaTileTossElement } from './tile-toss';
import { defineMochiJump, type UsaMochiJumpElement } from './mochi-jump';
import { defineTwinTitle, type UsaTwinTitleElement } from './twin-title';
import { defineFollowEyes, type UsaFollowEyesElement } from './follow-eyes';
import { defineNewtonCradle, type UsaNewtonCradleElement } from './newton-cradle';
import { defineSnowGlobe, type UsaSnowGlobeElement } from './snow-globe';
import { defineRubberStamp, type UsaRubberStampElement } from './rubber-stamp';
import { defineHourglass, type UsaHourglassElement } from './hourglass';
import { defineDiceRoll, type UsaDiceRollElement } from './dice-roll';
import { defineFortuneCookie, type UsaFortuneCookieElement } from './fortune-cookie';
import { defineSandRake, type UsaSandRakeElement } from './sand-rake';
import { defineTearPad, type UsaTearPadElement } from './tear-pad';
import { defineRotaryDial, type UsaRotaryDialElement } from './rotary-dial';
import { defineCassetteTape, type UsaCassetteTapeElement } from './cassette-tape';
import { definePolaroidPrint, type UsaPolaroidPrintElement } from './polaroid-print';
import { defineRadioTuner, type UsaRadioTunerElement } from './radio-tuner';
import { defineNixieTube, type UsaNixieTubeElement } from './nixie-tube';
import { defineMetronome, type UsaMetronomeElement } from './metronome';
import { defineLabelMaker, type UsaLabelMakerElement } from './label-maker';
import { defineTapeMeasure, type UsaTapeMeasureElement } from './tape-measure';
import { defineScatterField, type UsaScatterFieldElement } from './scatter-field';
import { defineSquishStepper, type UsaSquishStepperElement } from './squish-stepper';
import { defineAnalogStick, type UsaAnalogStickElement } from './analog-stick';
import { defineTransferButton, type UsaTransferButtonElement } from './transfer-button';
import { defineLensStack, type UsaLensStackElement } from './lens-stack';
import { defineIrisDiaphragm, type UsaIrisDiaphragmElement } from './iris-diaphragm';
import { defineContourRelief, type UsaContourReliefElement } from './contour-relief';
import { defineNumberStepper, type UsaNumberStepperElement } from './number-stepper';
import { definePassword, type UsaPasswordElement } from './password';
import { defineRangeSlider, type UsaRangeSliderElement } from './range-slider';
import { defineConsent, type UsaConsentElement } from './consent';
import { defineCtaPopup, type UsaCtaPopupElement } from './cta-popup';
import { defineValidationSummary, type UsaValidationSummaryElement } from './validation-summary';
/**
 * motionary/components/widgets — the 6.x animated UI widgets, in their own
 * entry so `motionary/components` and `components/lite` keep their size
 * budgets. Every widget is reduced-motion safe and keyboard accessible.
 *
 * ```ts
 * import { defineWidgets } from 'motionary/components/widgets';
 * defineWidgets(); // or defineCarousel(), defineTabBar(), …
 * ```
 * No build step: `<script src="https://unpkg.com/motionary@6/dist/widgets.umd.js">`
 * (registers every widget and every 6.x effect pack; `window.UsaWidgets`).
 */
import { defineCarousel, CAROUSEL_EFFECTS, type UsaCarouselElement } from './carousel';
import { defineTabBar, TAB_INDICATORS, type UsaTabBarElement } from './tab-bar';
import { defineDisclosure, type UsaDisclosureElement } from './disclosure';
import { defineStories, type UsaStoriesElement } from './stories';
import { defineToastStack, stackToast, TOAST_POSITIONS, type UsaToastStackElement, type StackToastOptions } from './toast';
import { defineModal, defineSheet, MODAL_EFFECTS, SHEET_SIDES, type UsaModalElement, type UsaSheetElement } from './overlay';
import { defineMenu, MENU_EFFECTS, type UsaMenuElement } from './menu';
import { defineProgressRing, defineOdometer, PROGRESS_VARIANTS, type UsaProgressRingElement, type UsaOdometerElement } from './meters';
import { defineSkeletonReveal, SKELETON_VARIANTS, type UsaSkeletonRevealElement } from './skeleton-reveal';
import { defineStarRating, type UsaStarRatingElement } from './star-rating';
import { defineMilestones, type UsaMilestonesElement } from './milestones';
import { defineMasonryFlow, type UsaMasonryFlowElement } from './masonry-flow';
import { defineCompare, type UsaCompareElement } from './compare';
import { defineCubeGallery, type UsaCubeGalleryElement } from './cube-gallery';
import { defineDock, type UsaDockElement } from './dock';
import { defineNavMorph, NAV_INDICATORS, type UsaNavMorphElement } from './nav-morph';
import { defineMenuToggle, TOGGLE_VARIANTS, type UsaMenuToggleElement } from './menu-toggle';
import { defineTip, TIP_PLACEMENTS, type UsaTipElement } from './tip';
import { defineStepper, type UsaStepperElement } from './stepper';
import { definePagination, pageWindow, type UsaPaginationElement } from './pagination';
import { defineSegmented, SEGMENTED_VARIANTS, type UsaSegmentedElement } from './segmented';
import { defineSwitch, SWITCH_VARIANTS, type UsaSwitchElement } from './switch';
import { defineKanban, type UsaKanbanElement } from './kanban';
import { defineSwipeDeck, type UsaSwipeDeckElement } from './swipe-deck';
import { defineWeatherCard, WEATHER_CONDITIONS, type UsaWeatherCardElement } from './weather-card';
import { definePullCord, type UsaPullCordElement } from './pull-cord';
import { defineDatePicker, monthGrid, parseISODate, type UsaDatePickerElement } from './date-picker';
import { defineColorPicker, hsvToHex, hexToHsv, type UsaColorPickerElement } from './color-picker';
import { defineFileDrop, type UsaFileDropElement } from './file-drop';
import { defineKeyframeEditor, type UsaKeyframeEditorElement } from './keyframe-editor';
import { defineMusicPlayer, type UsaMusicPlayerElement } from './music-player';
import { defineVolumeKnob, type UsaVolumeKnobElement } from './volume-knob';
import { defineEqualizer, EQ_PRESETS, type UsaEqualizerElement } from './equalizer';
import { defineLyrics, parseLRC, type UsaLyricsElement } from './lyrics';
import { defineBarChart, type UsaBarChartElement } from './bar-chart';
import { defineGauge, type UsaGaugeElement } from './gauge';
import { defineSparkline, SPARK_VARIANTS, sparkPoints, type UsaSparklineElement } from './sparkline';
import { defineKpi, type UsaKpiElement } from './kpi';
import { defineAddToCart, type UsaAddToCartElement } from './add-to-cart';
import { defineCartDrawer, cartTotal, type UsaCartDrawerElement, type CartItem } from './cart-drawer';
import { defineProductGallery, wrapIndex, type UsaProductGalleryElement } from './product-gallery';
import { defineCountdown, splitTime, type UsaCountdownElement } from './countdown';
import { defineMessageList, type UsaMessageListElement, type ChatMessage } from './message-list';
import { defineReactions, parseReactions, type UsaReactionsElement } from './reactions';
import { defineNotificationBell, type UsaNotificationBellElement, type BellNotice } from './notification-bell';
import { definePresence, PRESENCE_STATES, initials, type UsaPresenceElement, type PresenceState } from './presence';
import { defineLeaderboard, rankRows, type UsaLeaderboardElement, type LeaderRow } from './leaderboard';
import { defineXpBar, levelFor, type UsaXpBarElement } from './xp-bar';
import { defineBadgeWall, badgeProgress, type UsaBadgeWallElement, type WallBadge } from './badge-wall';
import { definePrizeWheel, wheelAngle, type UsaPrizeWheelElement } from './prize-wheel';
import { defineGlobe, project, parseMarkers, type UsaGlobeElement, type GlobeMarker } from './globe';
import { defineLocationCard, haversine, formatDistance, type UsaLocationCardElement } from './location-card';
import { defineField, passwordStrength, type UsaFieldElement } from './field';
import { defineOtp, sanitizeCode, type UsaOtpElement } from './otp';
import { defineUploadProgress, formatBytes, type UsaUploadProgressElement } from './upload-progress';
import { defineChatComposer, type UsaChatComposerElement } from './chat-composer';
import { defineSuggestionChips, parseChips, type UsaSuggestionChipsElement } from './suggestion-chips';
import { defineVoiceButton, waveBars, type UsaVoiceButtonElement } from './voice-button';
import { defineCommandPalette, fuzzyMatch, keyLabels, matchesKeys, type UsaCommandPaletteElement, type PaletteCommand } from './command-palette';
import { defineShortcut, type UsaShortcutElement } from './shortcut';
import { defineClockControl, type UsaClockControlElement } from './clock-control';
import { defineHydrate, type UsaHydrateElement } from './hydrate';
import { defineRedEnvelope, type UsaRedEnvelopeElement } from './red-envelope';
import { defineFestivalBanner, FESTIVAL_THEMES, type UsaFestivalBannerElement } from './festival-banner';
import { defineTerminal, type UsaTerminalElement } from './terminal';
import { defineRetroButton, RETRO_VARIANTS, type UsaRetroButtonElement } from './retro-button';
import { defineOrganicCard, type UsaOrganicCardElement } from './organic-card';
import { defineLiquidNav, type UsaLiquidNavElement } from './liquid-nav';
import { defineHudPanel, type UsaHudPanelElement } from './hud-panel';
import { defineRadar, parseTargets, type UsaRadarElement, type RadarTarget } from './radar';
import { defineStickyWall, type UsaStickyWallElement } from './sticky-wall';
import { defineSketchChart, type UsaSketchChartElement } from './sketch-chart';
import { defineThemeSwitcher, type UsaThemeSwitcherElement } from './theme-switcher';
import { defineThemeSurface, type UsaThemeSurfaceElement } from './theme-surface';
import { defineGyroCard, type UsaGyroCardElement } from './gyro-card';
import { defineGestureSticker, type UsaGestureStickerElement, type StickerState } from './gesture-sticker';
import { definePanorama, type UsaPanoramaElement } from './panorama';
import { defineSpatialCard, type UsaSpatialCardElement } from './spatial-card';
import { defineCodeExport, exportComponent, describeComponent, type UsaCodeExportElement, type ExportFormat, type ExportedNode } from './code-export';
import { definePropPanel, parseProps, type UsaPropPanelElement, type PropSpec } from './prop-panel';
import { defineMotion, type UsaMotionElement } from './motion';
import { definePluginStore, type UsaPluginStoreElement } from './plugin-store';
import { defineChapterNav, type UsaChapterNavElement } from './chapter-nav';
import { defineScene, type UsaSceneElement } from './scene';
import { defineLottie, type UsaLottieElement } from './lottie';
import { defineLottieIcon, LOTTIE_ICONS, type UsaLottieIconElement } from './lottie-icon';
import { defineGenArt, type UsaGenArtElement } from './gen-art';
import { defineBgGenerator, backgroundCss, type UsaBgGeneratorElement } from './bg-generator';
import { defineVideoCard, type UsaVideoCardElement } from './video-card';
import { defineHeroVideo, type UsaHeroVideoElement } from './hero-video';
import { defineMotionPrefs, type UsaMotionPrefsElement } from './motion-prefs';
import { definePauseAll, type UsaPauseAllElement } from './pause-all';
import { definePerfMonitor, type UsaPerfMonitorElement, type PerfStats } from './perf-monitor';
import { defineWorkerCanvas, WORKER_SCENES, WORKER_SCENE_FNS, type UsaWorkerCanvasElement } from './worker-canvas';
import { defineMotionSpec, type UsaMotionSpecElement } from './motion-spec';
import { defineNativePreview, type UsaNativePreviewElement } from './native-preview';
import { definePluginCard, type UsaPluginCardElement } from './plugin-card';
import { defineInstallButton, type UsaInstallButtonElement } from './install-button';
import { defineScrollScene, parseScrub, type UsaScrollSceneElement } from './scroll-scene';
import { defineMotionInspector, type UsaMotionInspectorElement } from './motion-inspector';
import { defineRouteTransition, type UsaRouteTransitionElement } from './route-transition';
import { defineTextSplitter, type UsaTextSplitterElement } from './text-splitter';
import { defineScrollRing, type UsaScrollRingElement } from './scroll-ring';
import { defineParallaxLayers, type UsaParallaxLayersElement } from './parallax-layers';
import { defineSmoothScroll, type UsaSmoothScrollElement } from './smooth-scroll';
import { defineGlScene, type UsaGlSceneElement } from './gl-scene';
import { defineGpuParticles, PARTICLE_SIM_WGSL, PARTICLE_DRAW_WGSL, type UsaGpuParticlesElement } from './gpu-particles';
import { defineShaderBackdrop, BACKDROP_PRESETS, POST_PASSES, type UsaShaderBackdropElement } from './shader-backdrop';
import { defineLottiePlayer, type UsaLottiePlayerElement } from './lottie-player';
import { defineRive, RIVE_PEER, RIVE_CDN, loadRiveRuntime, provideRiveRuntime, type UsaRiveElement } from './rive';
import { defineTokenEditor, type UsaTokenEditorElement } from './token-editor';
import { definePhysicsPlayground, PHYSICS_PRESETS, type UsaPhysicsPlaygroundElement } from './physics-playground';
import { defineFileTree } from './file-tree';
import { defineDownloadMenu } from './download-menu';
import { defineTitleSequence } from './title-sequence';
import { defineMotionPrompt, type UsaMotionPromptElement } from './motion-prompt';
import { defineMegaMenu, defineNavFlyout, type UsaMegaMenuElement, type UsaNavFlyoutElement } from './nav-panels';
import { defineFullscreenMenu, type UsaFullscreenMenuElement } from './fullscreen-menu';
import { defineBreadcrumbs, type UsaBreadcrumbsElement, type BreadcrumbItem } from './breadcrumbs';
import { defineMoAliases } from '../mo';
import { defineGravityWell, type UsaGravityWellElement } from './gravity-well';
import { defineLiquidMetal, type UsaLiquidMetalElement } from './liquid-metal';
import { defineReactionField, type UsaReactionFieldElement } from './reaction-field';
import { defineInkFlow, type UsaInkFlowElement } from './ink-flow';
import { defineFluidType, type UsaFluidTypeElement } from './fluid-type';
import { defineMagneticField, type UsaMagneticFieldElement } from './magnetic-field';
import { defineElasticMesh, type UsaElasticMeshElement } from './elastic-mesh';
import { defineSpringLab, type UsaSpringLabElement } from './spring-lab';
import { defineBezierLab, type UsaBezierLabElement } from './bezier-lab';
import { defineTextLoupe, type UsaTextLoupeElement } from './text-loupe';
import { defineRevisionReveal, type UsaRevisionRevealElement } from './revision-reveal';
import { defineHoldAction, type UsaHoldActionElement } from './hold-action';
import { defineScrubNumber, type UsaScrubNumberElement } from './scrub-number';
import { defineFlightStatus, type UsaFlightStatusElement } from './flight-status';
import { defineTransitProgress, type UsaTransitProgressElement } from './transit-progress';
import { defineSunTimeline, type UsaSunTimelineElement } from './sun-timeline';
import { defineDeliveryTracker, type UsaDeliveryTrackerElement } from './delivery-tracker';
import { defineGlucoseSparkline, type UsaGlucoseSparklineElement } from './glucose-sparkline';
import { defineCoffeeTimer, type UsaCoffeeTimerElement } from './coffee-timer';
import { defineVitalWave, type UsaVitalWaveElement } from './vital-wave';
import { defineOrbitPass, type UsaOrbitPassElement } from './orbit-pass';
import { defineMeterCountdown, type UsaMeterCountdownElement } from './meter-countdown';
import { defineRaceTelemetry, type UsaRaceTelemetryElement } from './race-telemetry';
import { defineWorkoutPlayer, type UsaWorkoutPlayerElement } from './workout-player';
import { defineStatusPill, type UsaStatusPillElement } from './status-pill';
import { defineRideStatus, type UsaRideStatusElement } from './ride-status';
import { defineRouteSparkline, type UsaRouteSparklineElement } from './route-sparkline';
import { defineActivityWall, type UsaActivityWallElement } from './activity-wall';
import { defineLuminousSwitch, type UsaLuminousSwitchElement } from './luminous-switch';
import { defineParticleIcon, type UsaParticleIconElement } from './particle-icon';
import { defineParticleButton, type UsaParticleButtonElement } from './particle-button';
import { defineHaloSegmented, type UsaHaloSegmentedElement } from './halo-segmented';
import { defineHaloSlider, type UsaHaloSliderElement } from './halo-slider';
import { defineOrbitProgress, type UsaOrbitProgressElement } from './orbit-progress';

export { defineEclipseToggle, type UsaEclipseToggleElement };
export { defineHueOrbit, type UsaHueOrbitElement };
export { defineNotchSlider, type UsaNotchSliderElement };
export { defineBulgeVolume, type UsaBulgeVolumeElement };
export { defineCopyButton, type UsaCopyButtonElement };
export { defineTileRelay, type UsaTileRelayElement };
export { defineSquishKey, type UsaSquishKeyElement };
export { defineSquishStepper, type UsaSquishStepperElement };
export { defineAnalogStick, type UsaAnalogStickElement };
export { defineTransferButton, type UsaTransferButtonElement };
export { hueColor } from './hue-orbit';
export { relayOrder } from './tile-relay';
export { deadZone } from './analog-stick';
export { defineSixDotOrbit, type UsaSixDotOrbitElement };
export { defineCenterBars, type UsaCenterBarsElement };
export { defineQuarterRing, type UsaQuarterRingElement };
export { defineTriplePulse, type UsaTriplePulseElement };
export { defineBreathOrb, type UsaBreathOrbElement };
export { defineThreeDotBounce, type UsaThreeDotBounceElement };
export { defineInfinityLoop, type UsaInfinityLoopElement };
export { defineSweepLines, type UsaSweepLinesElement };
export { defineWifiSignal, type UsaWifiSignalElement };
export { defineTextReveal, type UsaTextRevealElement };
export { defineJellyButton, type UsaJellyButtonElement };
export { defineBounceButton, type UsaBounceButtonElement };
export { defineTadaButton, type UsaTadaButtonElement };
export { defineGrooveToggle, type UsaGrooveToggleElement };
export { defineCartBadge, type UsaCartBadgeElement };
export { defineChipInput, type UsaChipInputElement };
export { definePlanPicker, type UsaPlanPickerElement };
export { defineAlignSwitch, type UsaAlignSwitchElement };
export { defineElasticSlider, type UsaElasticSliderElement };
export { defineCodeShake, type UsaCodeShakeElement };
export { defineStrengthMeter, type UsaStrengthMeterElement };
export { defineStepTrack, type UsaStepTrackElement };
export { defineElasticAccordion, type UsaElasticAccordionElement };
export { defineSquishIndicator, type UsaSquishIndicatorElement };
export { defineSidebar, type UsaSidebarElement };
export { defineScrollspy, type UsaScrollspyElement };
export { definePricing, type UsaPricingElement };
export { defineAnnouncementBar, type UsaAnnouncementBarElement };
export { defineStickyCta, type UsaStickyCtaElement };
export { defineBento, type UsaBentoElement };
export { defineEmptyState, type UsaEmptyStateElement };
export { defineLightbox, type UsaLightboxElement };
export { defineDataTable, type UsaDataTableElement };
export { defineFilterChips, type UsaFilterChipsElement };
export { defineHotspots, type UsaHotspotsElement };
export { defineFanCarousel, type UsaFanCarouselElement };
export { defineExpandCards, type UsaExpandCardsElement };
export { defineJsonViewer, type UsaJsonViewerElement };
export { defineScrollVelocity, type UsaScrollVelocityElement };
export { defineHorizontalScroll, type UsaHorizontalScrollElement };
export { defineImageTrail, type UsaImageTrailElement };
export { defineHoverRevealList, type UsaHoverRevealListElement };
export { defineLiquidGlass, type UsaLiquidGlassElement };
export { definePathMotion, type UsaPathMotionElement };
export { defineCutReveal, type UsaCutRevealElement };
export { defineSearchBar, type UsaSearchBarElement };
export { defineSubscribe, type UsaSubscribeElement };
export { defineDownloadButton, type UsaDownloadButtonElement };
export { defineRevealFooter, type UsaRevealFooterElement };
export { defineShapeDivider, type UsaShapeDividerElement };
export { defineScrollCue, type UsaScrollCueElement };
export { defineVirtualList, type UsaVirtualListElement };
export { defineInfiniteScroll, type UsaInfiniteScrollElement };
export { defineContextMenu, type UsaContextMenuElement };
export { defineSplitPane, type UsaSplitPaneElement };
export { defineDesktopWindows, type UsaDesktopWindowsElement };
export { defineStackSlider, type UsaStackSliderElement };
export { defineMorphCard, type UsaMorphCardElement };
export { defineScrollZoom, type UsaScrollZoomElement };
export { defineScrollBg, type UsaScrollBgElement };
export { defineImageTunnel, type UsaImageTunnelElement };
export { defineOrbitGallery, type UsaOrbitGalleryElement };
export { defineClothesline, type UsaClotheslineElement };
export { defineElasticFrame, type UsaElasticFrameElement };
export { defineBorderBeam, type UsaBorderBeamElement };
export { defineProgressTabs, type UsaProgressTabsElement };
export { defineCodeTabs, type UsaCodeTabsElement };
export { defineHelpfulVote, type UsaHelpfulVoteElement };
export { defineShareButton, type UsaShareButtonElement };
export { defineInlineEdit, type UsaInlineEditElement };
export { defineTagCloud, type UsaTagCloudElement };
export { defineHeatmap, type UsaHeatmapElement };
export { defineDonutChart, type UsaDonutChartElement };
export { defineSortableList, type UsaSortableListElement };
export { defineZoomLens, type UsaZoomLensElement };
export { defineRatingBars, type UsaRatingBarsElement };
export { defineChecklist, type UsaChecklistElement };
export { defineMeteors, type UsaMeteorsElement };
export { defineConnectBeam, type UsaConnectBeamElement };
export { defineRetroGrid, type UsaRetroGridElement };
export { defineOrbitRings, type UsaOrbitRingsElement };
export { defineLetterSwap, type UsaLetterSwapElement };
export { defineRippleGrid, type UsaRippleGridElement };
export { defineTour, type UsaTourElement };
export { defineSignaturePad, type UsaSignaturePadElement };
export { defineWheelPicker, type UsaWheelPickerElement };
export { defineMentionInput, type UsaMentionInputElement };
export { defineEmojiPicker, type UsaEmojiPickerElement };
export { defineCommentThread, type UsaCommentThreadElement };
export { defineDiffViewer, type UsaDiffViewerElement };
export { defineLineChart, type UsaLineChartElement };
export { defineFunnelChart, type UsaFunnelChartElement };
export { defineTreemap, type UsaTreemapElement };
export { defineGantt, type UsaGanttElement };
export { defineWaffleChart, type UsaWaffleChartElement };
export { defineSplitFlap, type UsaSplitFlapElement };
export { defineScratchCard, type UsaScratchCardElement };
export { definePageFlip, type UsaPageFlipElement };
export { defineCircularText, type UsaCircularTextElement };
export { definePixelTransition, type UsaPixelTransitionElement };
export { defineMagnetLines, type UsaMagnetLinesElement };
export { defineTextPressure, type UsaTextPressureElement };
export { defineShuffleGrid, type UsaShuffleGridElement };
export { defineIcon, type UsaIconElement };
export { defineIconPicker, type UsaIconPickerElement };
export { defineRadialMenu, type UsaRadialMenuElement };
export { defineHoverCard, type UsaHoverCardElement };
export { defineToggleGroup, type UsaToggleGroupElement };
export { defineTimePicker, type UsaTimePickerElement };
export { defineColorSwatches, type UsaColorSwatchesElement };
export { defineCalendarStrip, type UsaCalendarStripElement };
export { defineComparisonTable, type UsaComparisonTableElement };
export { defineRadialBars, type UsaRadialBarsElement };
export { defineBarRace, type UsaBarRaceElement };
export { defineBulletChart, type UsaBulletChartElement };
export { defineSlopeChart, type UsaSlopeChartElement };
export { defineDotPlot, type UsaDotPlotElement };
export { defineMicro, type UsaMicroElement };
export { defineMicroSwitch, type UsaMicroSwitchElement };
export { defineMicroCheckbox, type UsaMicroCheckboxElement };
export { defineMicroInput, type UsaMicroInputElement };
export { defineMicroButton, type UsaMicroButtonElement, type MicroButtonState };
export { defineMicroSlider, type UsaMicroSliderElement };
export { defineMicroSegmented, type UsaMicroSegmentedElement };
export { defineMicroStepper, type UsaMicroStepperElement };
export { defineSpringLike, type UsaSpringLikeElement };
export { defineSpringRating, type UsaSpringRatingElement };
export { defineSpringCopy, type UsaSpringCopyElement };
export { defineSpringTags, type UsaSpringTagsElement };
export { defineSpringCode, type UsaSpringCodeElement };
export { defineSpringList, type UsaSpringListElement };
export { defineSpringSwipe, type UsaSpringSwipeElement };
export { defineSpringToasts, type UsaSpringToastsElement, type SpringToastOptions };
export { defineSpringAccordion, type UsaSpringAccordionElement };
export { defineSpringCounter, type UsaSpringCounterElement };
export { defineSpringCollapse, type UsaSpringCollapseElement };
export { defineReadMore, type UsaReadMoreElement };
export { defineSpringSheet, type UsaSpringSheetElement };
export { defineSpringPager, type UsaSpringPagerElement };
export { defineElasticScroll, type UsaElasticScrollElement };
export { defineSpringStack, type UsaSpringStackElement };
export { defineSpringPip, type UsaSpringPipElement };
export { defineSpringIsland, type UsaSpringIslandElement };
export { defineSpringPeek, type UsaSpringPeekElement };
export { defineSpringScrollbar, type UsaSpringScrollbarElement };
export { defineSlideConfirm, type UsaSlideConfirmElement };
export { defineSpringChain, type UsaSpringChainElement };
export { defineFlingMarquee, type UsaFlingMarqueeElement };
export { defineFlingRuler, type UsaFlingRulerElement };
export { defineFlingDial, type UsaFlingDialElement };
export { defineSpringGrid, type UsaSpringGridElement };
export { defineChatHead, type UsaChatHeadElement };
export { defineFlingTabs, type UsaFlingTabsElement };
export { defineSwingSign, type UsaSwingSignElement };
export { defineAsciiPrint, type UsaAsciiPrintElement };
export { defineDitherGradient, type UsaDitherGradientElement };
export { defineFlashlightTabs, type UsaFlashlightTabsElement };
export { defineEdgeGlow, type UsaEdgeGlowElement };
export { defineContentsIsland, type UsaContentsIslandElement };
export { defineStretchDots, type UsaStretchDotsElement };
export { defineInkSwitch, type UsaInkSwitchElement };
export { defineBloomToggle, type UsaBloomToggleElement };
export { defineRockerSwitch, type UsaRockerSwitchElement };
export { defineLeafTabs, type UsaLeafTabsElement };
export { defineTideProgress, type UsaTideProgressElement };
export { definePebbleRating, type UsaPebbleRatingElement };
export { defineDominoRow, type UsaDominoRowElement };
export { defineFlipCoin, type UsaFlipCoinElement };
export { coverRadius, splashes, petalPose, leafTurn, tideLevel, wavePath, slosh, cairn, stepRating, dominoLean, dominoRest, dominoDelay, coinRotation, coinSide, parseSide, type CoinSide } from './moments-kit-22';
export { defineElasticString, type UsaElasticStringElement };
export { defineMergeDrops, type UsaMergeDropsElement };
export { defineJellyCube, type UsaJellyCubeElement };
export { defineScrubWave, type UsaScrubWaveElement };
export { defineZoomSlider, type UsaZoomSliderElement };
export { definePaperPlane, type UsaPaperPlaneElement };
export { defineBellToggle, type UsaBellToggleElement };
export { defineTristateCheck, type UsaTristateCheckElement };
export { pluckBend, stringPath, swingPath, stringSwing, stringFreq, mergedRadius, dropPull, dropsMerge, jellyStretch, jellyTransform, jellyLeash, wavePeaks, parsePeaks, clockTime, swell, tickLift, zoomText, planeFlight, bellSwing, bellBadge, groupState, pressParent, markPoints, type PlaneState } from './moments-kit-23';
export { defineTalkBuddy, type UsaTalkBuddyElement };
export { definePeekBuddy, type UsaPeekBuddyElement };
export { defineFloatBubbles, type UsaFloatBubblesElement };
export { definePeelCard, type UsaPeelCardElement };
export { defineTileToss, type UsaTileTossElement };
export { defineMochiJump, type UsaMochiJumpElement };
export { defineTwinTitle, type UsaTwinTitleElement };
export { defineFollowEyes, type UsaFollowEyesElement };
export { lookAt, lidAt, blinkGap, squash, parseLines, nextLine, typedCount, PEEK_EDGES, peekEdge, peekTransform, bubbleDrift, dropFall, PEEL_CORNERS, peelCorner, peelShapes, peelDrag, tossStart, tossStep, tossRest, mochiCharge, jumpHeight, mochiHop, letterDelay, twinShift, type PeekEdge, type PeelCorner, type TossTile } from './toy-kit-24';
export { toyFace, type ToyFace } from './toy-face';
export { defineRotaryDial, type UsaRotaryDialElement };
export { defineCassetteTape, type UsaCassetteTapeElement };
export { definePolaroidPrint, type UsaPolaroidPrintElement };
export { defineRadioTuner, type UsaRadioTunerElement };
export { defineNixieTube, type UsaNixieTubeElement };
export { defineMetronome, type UsaMetronomeElement };
export { defineLabelMaker, type UsaLabelMakerElement };
export { defineTapeMeasure, type UsaTapeMeasureElement };
export { DIAL_DIGITS, DIAL_STOP, DIAL_GAP, dialHole, dialTravel, dialPick, dialTurn, dialReturn, dialPulses, dialGroups, reelRadius, reelSpin, tapeClock, ejectAt, developLook, parseStations, tunerSignal, tunerSnap, nextStation, nixieCells, nixieRoll, clockDigits, beatMs, pendulumAngle, weightAt, bpmAt, tempoName, beatIn, labelText, labelFeed, labelCut, tapeLength, tapeRetract, tapeMarks, type Station } from './gadget-kit-26';
export { defineNewtonCradle, type UsaNewtonCradleElement };
export { defineSnowGlobe, type UsaSnowGlobeElement };
export { defineRubberStamp, type UsaRubberStampElement };
export { defineHourglass, type UsaHourglassElement };
export { defineDiceRoll, type UsaDiceRollElement };
export { defineFortuneCookie, type UsaFortuneCookieElement };
export { defineSandRake, type UsaSandRakeElement };
export { defineTearPad, type UsaTearPadElement };
export { cradleSwing, cradleClicks, cradleLift, globeFloor, flakeStart, globeShake, flakeStep, stampPress, stampTilt, stampSpot, sandLevels, hourglassFlip, clockLabel, DIE_FACES, dieValue, dieTarget, dieRoll, crackPhase, tinePoints, rakeAngle, grooveAlpha, padTear, padFall, type Flake } from './desk-kit-25';
export { ASCII_RAMP, ASCII_SCENES, PRINT_TAIL_ROWS, parseRamp, charFor, asciiRows, hash01, sceneLuma, printState, printHead, asciiFrame, pixelLuma, bayerMatrix, bayerAt, ditherPick, DITHER_COLORS, DITHER_SHAPES, parseColorList, parseRgb, gradientAt, GLOW_STATES, GLOW_COLORS, parseGlowState, envelope, glowLook, readProgress, sectionInView, percentText, slideFocus, dotGrow, nearestIndex, fillLabel, type AsciiScene, type GlowState } from './inspired-kit-21';
export { defineScatterField, type UsaScatterFieldElement };
export { scatterColumns, repelOffset, shockKick, settleStep, bodyAtRest, scatterTilt, SCATTER_MAX_COLUMNS, type ForceBody } from './force-kit-21';
export { stepDecimals, rulerRange, rulerValue, rulerIndex, rulerRest, parseDialOptions, dialAngle, dialDelta, detentAt, detentRotation, dialRest, gridSlot, slotAtPoint, slotStep, gridReorder, headRest, magnetPull, indicatorAt, pendulumStep, swingImpulse, pendulumAtRest, RULER_MAX_STEPS, type HeadSide } from './snap-kit-20';
export { parseCorner, cornerPoint, pipCorner, cornerStep, islandShape, thumbMetrics, scrollForThumb, labelAt, slideOutcome, chainPath, linkSize, wrapOffset, cruise, PIP_CORNERS, type PipCorner } from './fling-kit-19';
export { parseSnaps, sheetRest, pageAfter, dampedAt, pilePose, linesHeight } from './damped-kit-18';
export { burstPoints, compactCount, ratingAt, starFill, parseTags, addTags, codeChars, slotAt, shiftFor, swipeOpen, stackLayout, counterText, alignDigits, openSet } from './spring-kit-17';
export { rovingIndex, copyText, seeded, moveItem, numbers } from './kit-12';
export { shareUrl, SHARE_TARGETS, type ShareTarget } from './share-button';
export { tagSize } from './tag-cloud';
export { heatLevel } from './heatmap';
export { donutArcs } from './donut-chart';
export { dropIndex } from './sortable-list';
export { lensOffset } from './zoom-lens';
export { ratingSummary } from './rating-bars';
export { ringDash } from './checklist';
export { ICONS, ICON_GROUPS, ICON_CATEGORIES, ICON_SVG_ATTRS, iconNames, iconCategory, iconParts, iconSvg, searchIcons, type IconCategory, type IconPart } from './icon-set';
export { ICON_MOTIONS, ICON_TRIGGERS, iconElement, type IconMotion, type IconTrigger } from './icon';
export { iconCopyText, gridStep } from './icon-picker';
export { radialSpots, timeParts, formatTime, stepTime, hour12, luminance, inkOn, parseDay, dayText, weekStartOf, rowDiffers, cellMark, arcDash, raceRanks, frameValues, spreadLabels, signedNumbers, relativeChange } from './kit-15';
export { clampTo, tourPlace, wheelIndex, wheelTilt, mentionQuery, matchNames, diffLines, changedSpan, niceTicks, linePath, funnelRows, squarify, dayNumber, ganttSpan, waffleCells, flapSteps, shuffleOrder, pressureAt, angleTo, strokeWidth, type DiffLine } from './kit-13';
export { EMOJI, filterEmoji, type EmojiEntry } from './emoji-picker';
export { replyCount } from './comment-thread';
export { parseSeries } from './line-chart';
export { clearedShare } from './scratch-card';
export { turnAngle } from './page-flip';
export { circlePath } from './circular-text';
export { meteorAt } from './meteors';
export { orbitAngle } from './orbit-rings';
export { beamPath } from './connect-beam';
export { rippleAt } from './ripple-grid';
export { matchSuggestions } from './search-bar';
export { isEmail } from './subscribe';
export { percentLabel } from './download-button';
export { riseProgress } from './reveal-footer';
export { dividerPath, DIVIDER_SHAPES, type DividerShape } from './shape-divider';
export { CUE_KINDS } from './scroll-cue';
export { virtualWindow } from './virtual-list';
export { placeMenu } from './context-menu';
export { clampSplit } from './split-pane';
export { clampWindow } from './desktop-windows';
export { stackPose } from './stack-slider';
export { invertRect } from './morph-card';
export { zoomAt } from './scroll-zoom';
export { cleanColor, sectionAt } from './scroll-bg';
export { tunnelPose } from './image-tunnel';
export { frontIndex, ringRadius } from './orbit-gallery';
export { sagAt, swingStep } from './clothesline';
export { elasticPath } from './elastic-frame';
export {
  LOOK_PALETTES,
  LOOK_TREATMENTS,
  LOOK_FEELS,
  LOOK_FAMILIES,
  lookNames,
  lookInfo,
  lookTokens,
  lookRule,
  looksCss,
  adoptLooks,
  applyLook,
  type LookFamily,
  type LookPalette,
  type LookInfo,
} from './looks';
export { flip, measure, tween, safeImageUrl } from './kit';
export { EMPTY_ICONS } from './empty-state';
export { sortKey, compareKeys, type SortDirection } from './data-table';
export { fanPose } from './fan-carousel';
export { jsonPath } from './json-viewer';
export { velocityAmount, type VelocityMode } from './scroll-velocity';
export { trackOffset } from './horizontal-scroll';
export { cleanPathData } from './path-motion';
export { stripClips, type CutStyle } from './cut-reveal';
export { type BillingPeriod } from './pricing';
export { revealPieces } from './text-reveal';
export { badgeText } from './cart-badge';
export { splitChips } from './chip-input';
export { parsePlans, type PlanOption } from './plan-picker';
export { ALIGNMENTS, type Alignment } from './align-switch';
export { digitsOf } from './code-shake';
export { passwordScore, STRENGTH_WORDS } from './strength-meter';
export { parseOptions } from './squish-indicator';
export { defineLensStack, type UsaLensStackElement };
export { defineIrisDiaphragm, type UsaIrisDiaphragmElement };
export { defineContourRelief, type UsaContourReliefElement };
export { defineSelect, defineCombobox, defineMultiSelect, defineNumberStepper, definePassword, defineRangeSlider, defineConsent, defineCtaPopup, defineValidationSummary };
export type { UsaSelectElement, UsaComboboxElement, UsaMultiSelectElement, UsaNumberStepperElement, UsaPasswordElement, UsaRangeSliderElement, UsaConsentElement, UsaCtaPopupElement, UsaValidationSummaryElement };

export { defineFlightStatus, defineTransitProgress, defineSunTimeline, defineDeliveryTracker, defineGlucoseSparkline, defineCoffeeTimer, defineVitalWave, defineOrbitPass, defineMeterCountdown, defineRaceTelemetry, defineWorkoutPlayer, defineStatusPill, defineRideStatus, defineRouteSparkline, defineActivityWall };
export type { UsaFlightStatusElement, UsaTransitProgressElement, UsaSunTimelineElement, UsaDeliveryTrackerElement, UsaGlucoseSparklineElement, UsaCoffeeTimerElement, UsaVitalWaveElement, UsaOrbitPassElement, UsaMeterCountdownElement, UsaRaceTelemetryElement, UsaWorkoutPlayerElement, UsaStatusPillElement, UsaRideStatusElement, UsaRouteSparklineElement, UsaActivityWallElement };
export { defineLuminousSwitch, defineParticleIcon, defineParticleButton, defineHaloSegmented, defineHaloSlider, defineOrbitProgress };
export type { UsaLuminousSwitchElement, UsaParticleIconElement, UsaParticleButtonElement, UsaHaloSegmentedElement, UsaHaloSliderElement, UsaOrbitProgressElement };

export { defineFileTree, defineDownloadMenu, defineTitleSequence };
export { defineCarousel, defineTabBar, defineDisclosure, defineStories, CAROUSEL_EFFECTS, TAB_INDICATORS };
export type { UsaCarouselElement, UsaTabBarElement, UsaDisclosureElement, UsaStoriesElement };
export { defineToastStack, stackToast, TOAST_POSITIONS, defineModal, defineSheet, MODAL_EFFECTS, SHEET_SIDES, defineMenu, MENU_EFFECTS };
// 13.3.0: phones — soft keyboard (visualViewport) and rotation watcher shared by the overlays (docs/mobile.md)
export { watchViewport, viewportHeight } from '../viewport';
export type { UsaToastStackElement, StackToastOptions, UsaModalElement, UsaSheetElement, UsaMenuElement };

export { defineProgressRing, defineOdometer, PROGRESS_VARIANTS, defineSkeletonReveal, SKELETON_VARIANTS, defineStarRating };
export type { UsaProgressRingElement, UsaOdometerElement, UsaSkeletonRevealElement, UsaStarRatingElement };

export { defineMilestones, defineMasonryFlow, defineCompare, defineCubeGallery };
export type { UsaMilestonesElement, UsaMasonryFlowElement, UsaCompareElement, UsaCubeGalleryElement };

export { defineDock, defineNavMorph, NAV_INDICATORS, defineMenuToggle, TOGGLE_VARIANTS, defineTip, TIP_PLACEMENTS };
export type { UsaDockElement, UsaNavMorphElement, UsaMenuToggleElement, UsaTipElement };

export { defineStepper, definePagination, pageWindow, defineSegmented, SEGMENTED_VARIANTS, defineSwitch, SWITCH_VARIANTS };
export type { UsaStepperElement, UsaPaginationElement, UsaSegmentedElement, UsaSwitchElement };

export { defineKanban, defineSwipeDeck, defineWeatherCard, WEATHER_CONDITIONS, definePullCord };
export type { UsaKanbanElement, UsaSwipeDeckElement, UsaWeatherCardElement, UsaPullCordElement };

export { defineDatePicker, monthGrid, parseISODate, defineColorPicker, hsvToHex, hexToHsv, defineFileDrop, defineKeyframeEditor };
export type { UsaDatePickerElement, UsaColorPickerElement, UsaFileDropElement, UsaKeyframeEditorElement };

export { defineMusicPlayer, defineVolumeKnob, defineEqualizer, EQ_PRESETS, defineLyrics, parseLRC };
export type { UsaMusicPlayerElement, UsaVolumeKnobElement, UsaEqualizerElement, UsaLyricsElement };

export { defineBarChart, defineGauge, defineSparkline, SPARK_VARIANTS, sparkPoints, defineKpi };
export type { UsaBarChartElement, UsaGaugeElement, UsaSparklineElement, UsaKpiElement };

export { defineAddToCart, defineCartDrawer, cartTotal, defineProductGallery, wrapIndex, defineCountdown, splitTime };
export type { UsaAddToCartElement, UsaCartDrawerElement, CartItem, UsaProductGalleryElement, UsaCountdownElement };

export { defineMessageList, defineReactions, parseReactions, defineNotificationBell, definePresence, PRESENCE_STATES, initials };
export type { UsaMessageListElement, ChatMessage, UsaReactionsElement, UsaNotificationBellElement, BellNotice, UsaPresenceElement, PresenceState };

export { defineLeaderboard, rankRows, defineXpBar, levelFor, defineBadgeWall, badgeProgress, definePrizeWheel, wheelAngle };
export type { UsaLeaderboardElement, LeaderRow, UsaXpBarElement, UsaBadgeWallElement, WallBadge, UsaPrizeWheelElement };

export { defineGlobe, project, parseMarkers, defineLocationCard, haversine, formatDistance };
export type { UsaGlobeElement, GlobeMarker, UsaLocationCardElement };

export { defineField, passwordStrength, defineOtp, sanitizeCode, defineUploadProgress, formatBytes };
export type { UsaFieldElement, UsaOtpElement, UsaUploadProgressElement };

export { defineChatComposer, defineSuggestionChips, parseChips, defineVoiceButton, waveBars };
export type { UsaChatComposerElement, UsaSuggestionChipsElement, UsaVoiceButtonElement };

export { defineCommandPalette, fuzzyMatch, keyLabels, matchesKeys, defineShortcut };
export type { UsaCommandPaletteElement, PaletteCommand, UsaShortcutElement };

export { defineClockControl, defineHydrate };
export type { UsaClockControlElement, UsaHydrateElement };

export { defineRedEnvelope, defineFestivalBanner, FESTIVAL_THEMES };
export type { UsaRedEnvelopeElement, UsaFestivalBannerElement };

export { defineTerminal, defineRetroButton, RETRO_VARIANTS };
export type { UsaTerminalElement, UsaRetroButtonElement };

export { defineOrganicCard, defineLiquidNav };
export type { UsaOrganicCardElement, UsaLiquidNavElement };

export { defineHudPanel, defineRadar, parseTargets };
export type { UsaHudPanelElement, UsaRadarElement, RadarTarget };

export { defineStickyWall, defineSketchChart };
export type { UsaStickyWallElement, UsaSketchChartElement };

export { defineThemeSwitcher, defineThemeSurface };
export type { UsaThemeSwitcherElement, UsaThemeSurfaceElement };

export { defineGyroCard, defineGestureSticker };
export type { UsaGyroCardElement, UsaGestureStickerElement, StickerState };

export { definePanorama, defineSpatialCard };
export type { UsaPanoramaElement, UsaSpatialCardElement };

export { defineCodeExport, exportComponent, describeComponent, definePropPanel, parseProps };
export type { UsaCodeExportElement, ExportFormat, ExportedNode, UsaPropPanelElement, PropSpec };

export { defineMotion, definePluginStore };
export type { UsaMotionElement, UsaPluginStoreElement };

export { defineChapterNav, defineScene };
export type { UsaChapterNavElement, UsaSceneElement };

export { defineLottie, defineLottieIcon, LOTTIE_ICONS };
export type { UsaLottieElement, UsaLottieIconElement };

export { defineGenArt, defineBgGenerator, backgroundCss };
export type { UsaGenArtElement, UsaBgGeneratorElement };

export { defineVideoCard, defineHeroVideo };
export type { UsaVideoCardElement, UsaHeroVideoElement };

export { defineMotionPrefs, definePauseAll };
export type { UsaMotionPrefsElement, UsaPauseAllElement };

export { definePerfMonitor, defineWorkerCanvas, WORKER_SCENES, WORKER_SCENE_FNS };
export type { UsaPerfMonitorElement, PerfStats, UsaWorkerCanvasElement };

export { defineMotionSpec };
export type { UsaMotionSpecElement };

export { defineNativePreview };
export type { UsaNativePreviewElement };

export { definePluginCard, defineInstallButton };
export type { UsaPluginCardElement, UsaInstallButtonElement };

export { defineScrollScene, parseScrub, defineMotionInspector };
export type { UsaScrollSceneElement, UsaMotionInspectorElement };

export { defineRouteTransition, defineTextSplitter };
export type { UsaRouteTransitionElement, UsaTextSplitterElement };

export { defineScrollRing, defineParallaxLayers, defineSmoothScroll };
export type { UsaScrollRingElement, UsaParallaxLayersElement, UsaSmoothScrollElement };

export { defineGlScene, defineGpuParticles, PARTICLE_SIM_WGSL, PARTICLE_DRAW_WGSL, defineShaderBackdrop, BACKDROP_PRESETS, POST_PASSES };
export type { UsaGlSceneElement, UsaGpuParticlesElement, UsaShaderBackdropElement };

export { defineLottiePlayer, defineRive, RIVE_PEER, RIVE_CDN, loadRiveRuntime, provideRiveRuntime, defineTokenEditor };
export type { UsaLottiePlayerElement, UsaRiveElement, UsaTokenEditorElement };

export { definePhysicsPlayground, PHYSICS_PRESETS, defineMotionPrompt };
export type { UsaPhysicsPlaygroundElement, UsaMotionPromptElement };

export { defineMegaMenu, defineNavFlyout, defineFullscreenMenu, defineBreadcrumbs };
export type { UsaMegaMenuElement, UsaNavFlyoutElement, UsaFullscreenMenuElement, UsaBreadcrumbsElement, BreadcrumbItem };

/** The widgets by release (tag → define function). */
export { defineGravityWell, type UsaGravityWellElement };
export { defineLiquidMetal, type UsaLiquidMetalElement };
export { defineReactionField, type UsaReactionFieldElement };
export { defineInkFlow, type UsaInkFlowElement };
export { defineFluidType, type UsaFluidTypeElement };
export { defineMagneticField, type UsaMagneticFieldElement };
export { defineElasticMesh, type UsaElasticMeshElement };
export { defineSpringLab, type UsaSpringLabElement };
export { defineBezierLab, type UsaBezierLabElement };
export { defineTextLoupe, type UsaTextLoupeElement };
export { defineRevisionReveal, type UsaRevisionRevealElement };
export { defineHoldAction, type UsaHoldActionElement };
export { defineScrubNumber, type UsaScrubNumberElement };

export { defineTextarea, type UsaTextareaElement, defineSearchField, type UsaSearchFieldElement, defineFormStepper, type UsaFormStepperElement };

export const WIDGETS: Record<string, Record<string, (tag?: string) => CustomElementConstructor | undefined>> = {
  '6.2': { 'usa-carousel': defineCarousel, 'usa-tab-bar': defineTabBar, 'usa-disclosure': defineDisclosure, 'usa-stories': defineStories },
  '6.3': { 'usa-toast-stack': defineToastStack, 'usa-modal': defineModal, 'usa-sheet': defineSheet, 'usa-menu': defineMenu },
  '6.4': { 'usa-progress-ring': defineProgressRing, 'usa-odometer': defineOdometer, 'usa-skeleton-reveal': defineSkeletonReveal, 'usa-star-rating': defineStarRating },
  '6.5': { 'usa-milestones': defineMilestones, 'usa-masonry-flow': defineMasonryFlow, 'usa-compare': defineCompare, 'usa-cube-gallery': defineCubeGallery },
  '6.6': { 'usa-dock': defineDock, 'usa-nav-morph': defineNavMorph, 'usa-menu-toggle': defineMenuToggle, 'usa-tip': defineTip },
  '6.7': { 'usa-stepper': defineStepper, 'usa-pagination': definePagination, 'usa-segmented': defineSegmented, 'usa-switch': defineSwitch },
  '6.8': { 'usa-kanban': defineKanban, 'usa-swipe-deck': defineSwipeDeck, 'usa-weather-card': defineWeatherCard, 'usa-pull-cord': definePullCord },
  '6.9': { 'usa-date-picker': defineDatePicker, 'usa-color-picker': defineColorPicker, 'usa-file-drop': defineFileDrop, 'usa-keyframe-editor': defineKeyframeEditor },
  '7.1': { 'usa-music-player': defineMusicPlayer, 'usa-volume-knob': defineVolumeKnob, 'usa-equalizer': defineEqualizer, 'usa-lyrics': defineLyrics },
  '7.2': { 'usa-bar-chart': defineBarChart, 'usa-gauge': defineGauge, 'usa-sparkline': defineSparkline, 'usa-kpi': defineKpi },
  '7.3': { 'usa-add-to-cart': defineAddToCart, 'usa-cart-drawer': defineCartDrawer, 'usa-product-gallery': defineProductGallery, 'usa-countdown': defineCountdown },
  '7.4': { 'usa-message-list': defineMessageList, 'usa-reactions': defineReactions, 'usa-notification-bell': defineNotificationBell, 'usa-presence': definePresence },
  '7.5': { 'usa-leaderboard': defineLeaderboard, 'usa-xp-bar': defineXpBar, 'usa-badge-wall': defineBadgeWall, 'usa-prize-wheel': definePrizeWheel },
  '7.6': { 'usa-globe': defineGlobe, 'usa-location-card': defineLocationCard },
  '7.7': { 'usa-field': defineField, 'usa-otp': defineOtp, 'usa-upload-progress': defineUploadProgress },
  '7.8': { 'usa-chat-composer': defineChatComposer, 'usa-suggestion-chips': defineSuggestionChips, 'usa-voice-button': defineVoiceButton },
  '7.9': { 'usa-command-palette': defineCommandPalette, 'usa-shortcut': defineShortcut },
  '8.0': { 'usa-clock-control': defineClockControl, 'usa-hydrate': defineHydrate },
  '8.1': { 'usa-red-envelope': defineRedEnvelope, 'usa-festival-banner': defineFestivalBanner },
  '8.2': { 'usa-terminal': defineTerminal, 'usa-retro-button': defineRetroButton },
  '8.3': { 'usa-organic-card': defineOrganicCard, 'usa-liquid-nav': defineLiquidNav },
  '8.4': { 'usa-hud-panel': defineHudPanel, 'usa-radar': defineRadar },
  '8.5': { 'usa-sticky-wall': defineStickyWall, 'usa-sketch-chart': defineSketchChart },
  '8.6': { 'usa-theme-switcher': defineThemeSwitcher, 'usa-theme-surface': defineThemeSurface },
  '8.7': { 'usa-gyro-card': defineGyroCard, 'usa-gesture-sticker': defineGestureSticker },
  '8.8': { 'usa-panorama': definePanorama, 'usa-spatial-card': defineSpatialCard },
  '8.9': { 'usa-code-export': defineCodeExport, 'usa-prop-panel': definePropPanel },
  '9.0': { 'usa-motion': defineMotion, 'usa-plugin-store': definePluginStore },
  '9.1': { 'usa-chapter-nav': defineChapterNav, 'usa-scene': defineScene },
  '9.2': { 'usa-lottie': defineLottie, 'usa-lottie-icon': defineLottieIcon },
  '9.3': { 'usa-gen-art': defineGenArt, 'usa-bg-generator': defineBgGenerator },
  '9.4': { 'usa-video-card': defineVideoCard, 'usa-hero-video': defineHeroVideo },
  '9.5': { 'usa-motion-prefs': defineMotionPrefs, 'usa-pause-all': definePauseAll },
  '9.6': { 'usa-perf-monitor': definePerfMonitor, 'usa-worker-canvas': defineWorkerCanvas },
  '9.7': { 'usa-motion-spec': defineMotionSpec },
  '9.8': { 'usa-native-preview': defineNativePreview },
  '10.1': { 'usa-plugin-card': definePluginCard, 'usa-install-button': defineInstallButton },
  '10.2': { 'usa-scroll-scene': defineScrollScene, 'usa-motion-inspector': defineMotionInspector },
  '10.3': { 'usa-route-transition': defineRouteTransition, 'usa-text-splitter': defineTextSplitter },
  '10.4': { 'usa-scroll-ring': defineScrollRing, 'usa-parallax-layers': defineParallaxLayers, 'usa-smooth-scroll': defineSmoothScroll },
  '10.5': { 'usa-gl-scene': defineGlScene, 'usa-gpu-particles': defineGpuParticles, 'usa-shader-backdrop': defineShaderBackdrop },
  '10.6': { 'usa-lottie-player': defineLottiePlayer, 'usa-rive': defineRive, 'usa-token-editor': defineTokenEditor },
  '10.7': { 'usa-physics-playground': definePhysicsPlayground, 'usa-motion-prompt': defineMotionPrompt },
  '17.3': { 'usa-mega-menu': defineMegaMenu, 'usa-nav-flyout': defineNavFlyout, 'usa-fullscreen-menu': defineFullscreenMenu, 'usa-breadcrumbs': defineBreadcrumbs, 'usa-file-tree': defineFileTree, 'usa-download-menu': defineDownloadMenu, 'usa-title-sequence': defineTitleSequence },
  '17.26': { 'usa-rotary-dial': defineRotaryDial, 'usa-cassette-tape': defineCassetteTape, 'usa-polaroid-print': definePolaroidPrint, 'usa-radio-tuner': defineRadioTuner, 'usa-nixie-tube': defineNixieTube, 'usa-metronome': defineMetronome, 'usa-label-maker': defineLabelMaker, 'usa-tape-measure': defineTapeMeasure },
  '17.25': { 'usa-newton-cradle': defineNewtonCradle, 'usa-snow-globe': defineSnowGlobe, 'usa-rubber-stamp': defineRubberStamp, 'usa-hourglass': defineHourglass, 'usa-dice-roll': defineDiceRoll, 'usa-fortune-cookie': defineFortuneCookie, 'usa-sand-rake': defineSandRake, 'usa-tear-pad': defineTearPad },
  '17.24': { 'usa-talk-buddy': defineTalkBuddy, 'usa-peek-buddy': definePeekBuddy, 'usa-float-bubbles': defineFloatBubbles, 'usa-peel-card': definePeelCard, 'usa-tile-toss': defineTileToss, 'usa-mochi-jump': defineMochiJump, 'usa-twin-title': defineTwinTitle, 'usa-follow-eyes': defineFollowEyes },
  '17.23': { 'usa-elastic-string': defineElasticString, 'usa-merge-drops': defineMergeDrops, 'usa-jelly-cube': defineJellyCube, 'usa-scrub-wave': defineScrubWave, 'usa-zoom-slider': defineZoomSlider, 'usa-paper-plane': definePaperPlane, 'usa-bell-toggle': defineBellToggle, 'usa-tristate-check': defineTristateCheck },
  '17.22': { 'usa-ink-switch': defineInkSwitch, 'usa-bloom-toggle': defineBloomToggle, 'usa-rocker-switch': defineRockerSwitch, 'usa-leaf-tabs': defineLeafTabs, 'usa-tide-progress': defineTideProgress, 'usa-pebble-rating': definePebbleRating, 'usa-domino-row': defineDominoRow, 'usa-flip-coin': defineFlipCoin },
  '17.21': { 'usa-scatter-field': defineScatterField, 'usa-ascii-print': defineAsciiPrint, 'usa-dither-gradient': defineDitherGradient, 'usa-flashlight-tabs': defineFlashlightTabs, 'usa-edge-glow': defineEdgeGlow, 'usa-contents-island': defineContentsIsland, 'usa-stretch-dots': defineStretchDots },
  '17.20': { 'usa-fling-ruler': defineFlingRuler, 'usa-fling-dial': defineFlingDial, 'usa-spring-grid': defineSpringGrid, 'usa-chat-head': defineChatHead, 'usa-fling-tabs': defineFlingTabs, 'usa-swing-sign': defineSwingSign },
  '17.19': { 'usa-spring-pip': defineSpringPip, 'usa-spring-island': defineSpringIsland, 'usa-spring-peek': defineSpringPeek, 'usa-spring-scrollbar': defineSpringScrollbar, 'usa-slide-confirm': defineSlideConfirm, 'usa-spring-chain': defineSpringChain, 'usa-fling-marquee': defineFlingMarquee },
  '17.18': { 'usa-spring-collapse': defineSpringCollapse, 'usa-read-more': defineReadMore, 'usa-spring-sheet': defineSpringSheet, 'usa-spring-pager': defineSpringPager, 'usa-elastic-scroll': defineElasticScroll, 'usa-spring-stack': defineSpringStack },
  '17.17': { 'usa-spring-like': defineSpringLike, 'usa-spring-rating': defineSpringRating, 'usa-spring-copy': defineSpringCopy, 'usa-spring-tags': defineSpringTags, 'usa-spring-code': defineSpringCode, 'usa-spring-list': defineSpringList, 'usa-spring-swipe': defineSpringSwipe, 'usa-spring-toasts': defineSpringToasts, 'usa-spring-accordion': defineSpringAccordion, 'usa-spring-counter': defineSpringCounter },
  '17.16': { 'usa-micro': defineMicro, 'usa-micro-switch': defineMicroSwitch, 'usa-micro-checkbox': defineMicroCheckbox, 'usa-micro-input': defineMicroInput, 'usa-micro-button': defineMicroButton, 'usa-micro-slider': defineMicroSlider, 'usa-micro-segmented': defineMicroSegmented, 'usa-micro-stepper': defineMicroStepper },
  '17.15': { 'usa-radial-menu': defineRadialMenu, 'usa-hover-card': defineHoverCard, 'usa-toggle-group': defineToggleGroup, 'usa-time-picker': defineTimePicker, 'usa-color-swatches': defineColorSwatches, 'usa-calendar-strip': defineCalendarStrip, 'usa-comparison-table': defineComparisonTable, 'usa-radial-bars': defineRadialBars, 'usa-bar-race': defineBarRace, 'usa-bullet-chart': defineBulletChart, 'usa-slope-chart': defineSlopeChart, 'usa-dot-plot': defineDotPlot },
  '17.14': { 'usa-icon': defineIcon, 'usa-icon-picker': defineIconPicker },
  '17.13': { 'usa-tour': defineTour, 'usa-signature-pad': defineSignaturePad, 'usa-wheel-picker': defineWheelPicker, 'usa-mention-input': defineMentionInput, 'usa-emoji-picker': defineEmojiPicker, 'usa-comment-thread': defineCommentThread, 'usa-diff-viewer': defineDiffViewer, 'usa-line-chart': defineLineChart, 'usa-funnel-chart': defineFunnelChart, 'usa-treemap': defineTreemap, 'usa-gantt': defineGantt, 'usa-waffle-chart': defineWaffleChart, 'usa-split-flap': defineSplitFlap, 'usa-scratch-card': defineScratchCard, 'usa-page-flip': definePageFlip, 'usa-circular-text': defineCircularText, 'usa-pixel-transition': definePixelTransition, 'usa-magnet-lines': defineMagnetLines, 'usa-text-pressure': defineTextPressure, 'usa-shuffle-grid': defineShuffleGrid },
  '17.12': { 'usa-progress-tabs': defineProgressTabs, 'usa-code-tabs': defineCodeTabs, 'usa-helpful-vote': defineHelpfulVote, 'usa-share-button': defineShareButton, 'usa-inline-edit': defineInlineEdit, 'usa-tag-cloud': defineTagCloud, 'usa-heatmap': defineHeatmap, 'usa-donut-chart': defineDonutChart, 'usa-sortable-list': defineSortableList, 'usa-zoom-lens': defineZoomLens, 'usa-rating-bars': defineRatingBars, 'usa-checklist': defineChecklist, 'usa-meteors': defineMeteors, 'usa-connect-beam': defineConnectBeam, 'usa-retro-grid': defineRetroGrid, 'usa-orbit-rings': defineOrbitRings, 'usa-letter-swap': defineLetterSwap, 'usa-ripple-grid': defineRippleGrid },
  '17.11': { 'usa-search-bar': defineSearchBar, 'usa-subscribe': defineSubscribe, 'usa-download-button': defineDownloadButton, 'usa-reveal-footer': defineRevealFooter, 'usa-shape-divider': defineShapeDivider, 'usa-scroll-cue': defineScrollCue, 'usa-virtual-list': defineVirtualList, 'usa-infinite-scroll': defineInfiniteScroll, 'usa-context-menu': defineContextMenu, 'usa-split-pane': defineSplitPane, 'usa-desktop-windows': defineDesktopWindows, 'usa-stack-slider': defineStackSlider, 'usa-morph-card': defineMorphCard, 'usa-scroll-zoom': defineScrollZoom, 'usa-scroll-bg': defineScrollBg, 'usa-image-tunnel': defineImageTunnel, 'usa-orbit-gallery': defineOrbitGallery, 'usa-clothesline': defineClothesline, 'usa-elastic-frame': defineElasticFrame, 'usa-border-beam': defineBorderBeam },
  '17.10': { 'usa-sidebar': defineSidebar, 'usa-scrollspy': defineScrollspy, 'usa-pricing': definePricing, 'usa-announcement-bar': defineAnnouncementBar, 'usa-sticky-cta': defineStickyCta, 'usa-bento': defineBento, 'usa-empty-state': defineEmptyState, 'usa-lightbox': defineLightbox, 'usa-data-table': defineDataTable, 'usa-filter-chips': defineFilterChips, 'usa-hotspots': defineHotspots, 'usa-fan-carousel': defineFanCarousel, 'usa-expand-cards': defineExpandCards, 'usa-json-viewer': defineJsonViewer, 'usa-scroll-velocity': defineScrollVelocity, 'usa-horizontal-scroll': defineHorizontalScroll, 'usa-image-trail': defineImageTrail, 'usa-hover-reveal-list': defineHoverRevealList, 'usa-liquid-glass': defineLiquidGlass, 'usa-path-motion': definePathMotion, 'usa-cut-reveal': defineCutReveal },
  '17.9': { 'usa-eclipse-toggle': defineEclipseToggle, 'usa-hue-orbit': defineHueOrbit, 'usa-notch-slider': defineNotchSlider, 'usa-bulge-volume': defineBulgeVolume, 'usa-copy-button': defineCopyButton, 'usa-tile-relay': defineTileRelay, 'usa-squish-key': defineSquishKey, 'usa-squish-stepper': defineSquishStepper, 'usa-analog-stick': defineAnalogStick, 'usa-transfer-button': defineTransferButton, 'usa-six-dot-orbit': defineSixDotOrbit, 'usa-center-bars': defineCenterBars, 'usa-quarter-ring': defineQuarterRing, 'usa-triple-pulse': defineTriplePulse, 'usa-breath-orb': defineBreathOrb, 'usa-three-dot-bounce': defineThreeDotBounce, 'usa-infinity-loop': defineInfinityLoop, 'usa-sweep-lines': defineSweepLines, 'usa-wifi-signal': defineWifiSignal, 'usa-text-reveal': defineTextReveal, 'usa-jelly-button': defineJellyButton, 'usa-bounce-button': defineBounceButton, 'usa-tada-button': defineTadaButton, 'usa-groove-toggle': defineGrooveToggle, 'usa-cart-badge': defineCartBadge, 'usa-chip-input': defineChipInput, 'usa-plan-picker': definePlanPicker, 'usa-align-switch': defineAlignSwitch, 'usa-elastic-slider': defineElasticSlider, 'usa-code-shake': defineCodeShake, 'usa-strength-meter': defineStrengthMeter, 'usa-step-track': defineStepTrack, 'usa-elastic-accordion': defineElasticAccordion, 'usa-squish-indicator': defineSquishIndicator },
  '17.8': { 'usa-lens-stack': defineLensStack, 'usa-iris-diaphragm': defineIrisDiaphragm, 'usa-contour-relief': defineContourRelief },
  '17.7': { 'usa-textarea': defineTextarea, 'usa-search-field': defineSearchField, 'usa-form-stepper': defineFormStepper, 'usa-select': defineSelect, 'usa-combobox': defineCombobox, 'usa-multi-select': defineMultiSelect, 'usa-number-stepper': defineNumberStepper, 'usa-password': definePassword, 'usa-range-slider': defineRangeSlider, 'usa-consent': defineConsent, 'usa-cta-popup': defineCtaPopup, 'usa-validation-summary': defineValidationSummary },
  '17.6': { 'usa-gravity-well': defineGravityWell, 'usa-liquid-metal': defineLiquidMetal, 'usa-reaction-field': defineReactionField, 'usa-ink-flow': defineInkFlow, 'usa-fluid-type': defineFluidType, 'usa-magnetic-field': defineMagneticField, 'usa-elastic-mesh': defineElasticMesh, 'usa-spring-lab': defineSpringLab, 'usa-bezier-lab': defineBezierLab, 'usa-text-loupe': defineTextLoupe, 'usa-revision-reveal': defineRevisionReveal, 'usa-hold-action': defineHoldAction, 'usa-scrub-number': defineScrubNumber },
  '17.5': { 'usa-flight-status': defineFlightStatus, 'usa-transit-progress': defineTransitProgress, 'usa-sun-timeline': defineSunTimeline, 'usa-delivery-tracker': defineDeliveryTracker, 'usa-glucose-sparkline': defineGlucoseSparkline, 'usa-coffee-timer': defineCoffeeTimer, 'usa-vital-wave': defineVitalWave, 'usa-orbit-pass': defineOrbitPass, 'usa-meter-countdown': defineMeterCountdown, 'usa-race-telemetry': defineRaceTelemetry, 'usa-workout-player': defineWorkoutPlayer, 'usa-status-pill': defineStatusPill, 'usa-ride-status': defineRideStatus, 'usa-route-sparkline': defineRouteSparkline, 'usa-activity-wall': defineActivityWall },
  '17.4': { 'usa-luminous-switch': defineLuminousSwitch, 'usa-particle-icon': defineParticleIcon, 'usa-particle-button': defineParticleButton, 'usa-halo-segmented': defineHaloSegmented, 'usa-halo-slider': defineHaloSlider, 'usa-orbit-progress': defineOrbitProgress },
};

/** Every widget tag, in release order. */
export const WIDGET_TAGS: string[] = /*#__PURE__*/ Object.values(WIDGETS).flatMap((g) => Object.keys(g));

/**
 * Register every widget (or only those of one release, e.g. `'6.2'`). 17.3: `mo-*` is the default name — this turns on
 * the `<mo-*>` names first (`defineMoAliases()`); the `usa-*` names stay registered as deprecated aliases.
 */
export function defineWidgets(release?: string): void {
  defineMoAliases();
  for (const [v, group] of Object.entries(WIDGETS)) if (!release || release === v) for (const [tag, fn] of Object.entries(group)) fn(tag);
}

declare global {
  interface HTMLElementTagNameMap {
    'usa-eclipse-toggle': UsaEclipseToggleElement;
    'mo-eclipse-toggle': UsaEclipseToggleElement;
    'usa-hue-orbit': UsaHueOrbitElement;
    'mo-hue-orbit': UsaHueOrbitElement;
    'usa-notch-slider': UsaNotchSliderElement;
    'mo-notch-slider': UsaNotchSliderElement;
    'usa-bulge-volume': UsaBulgeVolumeElement;
    'mo-bulge-volume': UsaBulgeVolumeElement;
    'usa-copy-button': UsaCopyButtonElement;
    'mo-copy-button': UsaCopyButtonElement;
    'usa-tile-relay': UsaTileRelayElement;
    'mo-tile-relay': UsaTileRelayElement;
    'usa-squish-key': UsaSquishKeyElement;
    'mo-squish-key': UsaSquishKeyElement;
    'usa-squish-stepper': UsaSquishStepperElement;
    'mo-squish-stepper': UsaSquishStepperElement;
    'usa-analog-stick': UsaAnalogStickElement;
    'mo-analog-stick': UsaAnalogStickElement;
    'usa-transfer-button': UsaTransferButtonElement;
    'mo-transfer-button': UsaTransferButtonElement;
    'usa-six-dot-orbit': UsaSixDotOrbitElement;
    'mo-six-dot-orbit': UsaSixDotOrbitElement;
    'usa-center-bars': UsaCenterBarsElement;
    'mo-center-bars': UsaCenterBarsElement;
    'usa-quarter-ring': UsaQuarterRingElement;
    'mo-quarter-ring': UsaQuarterRingElement;
    'usa-triple-pulse': UsaTriplePulseElement;
    'mo-triple-pulse': UsaTriplePulseElement;
    'usa-breath-orb': UsaBreathOrbElement;
    'mo-breath-orb': UsaBreathOrbElement;
    'usa-three-dot-bounce': UsaThreeDotBounceElement;
    'mo-three-dot-bounce': UsaThreeDotBounceElement;
    'usa-infinity-loop': UsaInfinityLoopElement;
    'mo-infinity-loop': UsaInfinityLoopElement;
    'usa-sweep-lines': UsaSweepLinesElement;
    'mo-sweep-lines': UsaSweepLinesElement;
    'usa-wifi-signal': UsaWifiSignalElement;
    'mo-wifi-signal': UsaWifiSignalElement;
    'usa-text-reveal': UsaTextRevealElement;
    'mo-text-reveal': UsaTextRevealElement;
    'usa-jelly-button': UsaJellyButtonElement;
    'mo-jelly-button': UsaJellyButtonElement;
    'usa-bounce-button': UsaBounceButtonElement;
    'mo-bounce-button': UsaBounceButtonElement;
    'usa-tada-button': UsaTadaButtonElement;
    'mo-tada-button': UsaTadaButtonElement;
    'usa-groove-toggle': UsaGrooveToggleElement;
    'mo-groove-toggle': UsaGrooveToggleElement;
    'usa-cart-badge': UsaCartBadgeElement;
    'mo-cart-badge': UsaCartBadgeElement;
    'usa-chip-input': UsaChipInputElement;
    'mo-chip-input': UsaChipInputElement;
    'usa-plan-picker': UsaPlanPickerElement;
    'mo-plan-picker': UsaPlanPickerElement;
    'usa-align-switch': UsaAlignSwitchElement;
    'mo-align-switch': UsaAlignSwitchElement;
    'usa-elastic-slider': UsaElasticSliderElement;
    'mo-elastic-slider': UsaElasticSliderElement;
    'usa-code-shake': UsaCodeShakeElement;
    'mo-code-shake': UsaCodeShakeElement;
    'usa-strength-meter': UsaStrengthMeterElement;
    'mo-strength-meter': UsaStrengthMeterElement;
    'usa-step-track': UsaStepTrackElement;
    'mo-step-track': UsaStepTrackElement;
    'usa-elastic-accordion': UsaElasticAccordionElement;
    'mo-elastic-accordion': UsaElasticAccordionElement;
    'usa-squish-indicator': UsaSquishIndicatorElement;
    'mo-squish-indicator': UsaSquishIndicatorElement;
    'usa-sidebar': UsaSidebarElement;
    'mo-sidebar': UsaSidebarElement;
    'usa-scrollspy': UsaScrollspyElement;
    'mo-scrollspy': UsaScrollspyElement;
    'usa-pricing': UsaPricingElement;
    'mo-pricing': UsaPricingElement;
    'usa-announcement-bar': UsaAnnouncementBarElement;
    'mo-announcement-bar': UsaAnnouncementBarElement;
    'usa-sticky-cta': UsaStickyCtaElement;
    'mo-sticky-cta': UsaStickyCtaElement;
    'usa-bento': UsaBentoElement;
    'mo-bento': UsaBentoElement;
    'usa-empty-state': UsaEmptyStateElement;
    'mo-empty-state': UsaEmptyStateElement;
    'usa-lightbox': UsaLightboxElement;
    'mo-lightbox': UsaLightboxElement;
    'usa-data-table': UsaDataTableElement;
    'mo-data-table': UsaDataTableElement;
    'usa-filter-chips': UsaFilterChipsElement;
    'mo-filter-chips': UsaFilterChipsElement;
    'usa-hotspots': UsaHotspotsElement;
    'mo-hotspots': UsaHotspotsElement;
    'usa-fan-carousel': UsaFanCarouselElement;
    'mo-fan-carousel': UsaFanCarouselElement;
    'usa-expand-cards': UsaExpandCardsElement;
    'mo-expand-cards': UsaExpandCardsElement;
    'usa-json-viewer': UsaJsonViewerElement;
    'mo-json-viewer': UsaJsonViewerElement;
    'usa-scroll-velocity': UsaScrollVelocityElement;
    'mo-scroll-velocity': UsaScrollVelocityElement;
    'usa-horizontal-scroll': UsaHorizontalScrollElement;
    'mo-horizontal-scroll': UsaHorizontalScrollElement;
    'usa-image-trail': UsaImageTrailElement;
    'mo-image-trail': UsaImageTrailElement;
    'usa-hover-reveal-list': UsaHoverRevealListElement;
    'mo-hover-reveal-list': UsaHoverRevealListElement;
    'usa-liquid-glass': UsaLiquidGlassElement;
    'mo-liquid-glass': UsaLiquidGlassElement;
    'usa-path-motion': UsaPathMotionElement;
    'mo-path-motion': UsaPathMotionElement;
    'usa-cut-reveal': UsaCutRevealElement;
    'mo-cut-reveal': UsaCutRevealElement;
    'usa-search-bar': UsaSearchBarElement;
    'mo-search-bar': UsaSearchBarElement;
    'usa-subscribe': UsaSubscribeElement;
    'mo-subscribe': UsaSubscribeElement;
    'usa-download-button': UsaDownloadButtonElement;
    'mo-download-button': UsaDownloadButtonElement;
    'usa-reveal-footer': UsaRevealFooterElement;
    'mo-reveal-footer': UsaRevealFooterElement;
    'usa-shape-divider': UsaShapeDividerElement;
    'mo-shape-divider': UsaShapeDividerElement;
    'usa-scroll-cue': UsaScrollCueElement;
    'mo-scroll-cue': UsaScrollCueElement;
    'usa-virtual-list': UsaVirtualListElement;
    'mo-virtual-list': UsaVirtualListElement;
    'usa-infinite-scroll': UsaInfiniteScrollElement;
    'mo-infinite-scroll': UsaInfiniteScrollElement;
    'usa-context-menu': UsaContextMenuElement;
    'mo-context-menu': UsaContextMenuElement;
    'usa-split-pane': UsaSplitPaneElement;
    'mo-split-pane': UsaSplitPaneElement;
    'usa-desktop-windows': UsaDesktopWindowsElement;
    'mo-desktop-windows': UsaDesktopWindowsElement;
    'usa-stack-slider': UsaStackSliderElement;
    'mo-stack-slider': UsaStackSliderElement;
    'usa-morph-card': UsaMorphCardElement;
    'mo-morph-card': UsaMorphCardElement;
    'usa-scroll-zoom': UsaScrollZoomElement;
    'mo-scroll-zoom': UsaScrollZoomElement;
    'usa-scroll-bg': UsaScrollBgElement;
    'mo-scroll-bg': UsaScrollBgElement;
    'usa-image-tunnel': UsaImageTunnelElement;
    'mo-image-tunnel': UsaImageTunnelElement;
    'usa-orbit-gallery': UsaOrbitGalleryElement;
    'mo-orbit-gallery': UsaOrbitGalleryElement;
    'usa-clothesline': UsaClotheslineElement;
    'mo-clothesline': UsaClotheslineElement;
    'usa-elastic-frame': UsaElasticFrameElement;
    'mo-elastic-frame': UsaElasticFrameElement;
    'usa-border-beam': UsaBorderBeamElement;
    'mo-border-beam': UsaBorderBeamElement;
    'usa-progress-tabs': UsaProgressTabsElement;
    'mo-progress-tabs': UsaProgressTabsElement;
    'usa-code-tabs': UsaCodeTabsElement;
    'mo-code-tabs': UsaCodeTabsElement;
    'usa-helpful-vote': UsaHelpfulVoteElement;
    'mo-helpful-vote': UsaHelpfulVoteElement;
    'usa-share-button': UsaShareButtonElement;
    'mo-share-button': UsaShareButtonElement;
    'usa-inline-edit': UsaInlineEditElement;
    'mo-inline-edit': UsaInlineEditElement;
    'usa-tag-cloud': UsaTagCloudElement;
    'mo-tag-cloud': UsaTagCloudElement;
    'usa-heatmap': UsaHeatmapElement;
    'mo-heatmap': UsaHeatmapElement;
    'usa-donut-chart': UsaDonutChartElement;
    'mo-donut-chart': UsaDonutChartElement;
    'usa-sortable-list': UsaSortableListElement;
    'mo-sortable-list': UsaSortableListElement;
    'usa-zoom-lens': UsaZoomLensElement;
    'mo-zoom-lens': UsaZoomLensElement;
    'usa-rating-bars': UsaRatingBarsElement;
    'mo-rating-bars': UsaRatingBarsElement;
    'usa-checklist': UsaChecklistElement;
    'mo-checklist': UsaChecklistElement;
    'usa-meteors': UsaMeteorsElement;
    'mo-meteors': UsaMeteorsElement;
    'usa-connect-beam': UsaConnectBeamElement;
    'mo-connect-beam': UsaConnectBeamElement;
    'usa-retro-grid': UsaRetroGridElement;
    'mo-retro-grid': UsaRetroGridElement;
    'usa-orbit-rings': UsaOrbitRingsElement;
    'mo-orbit-rings': UsaOrbitRingsElement;
    'usa-letter-swap': UsaLetterSwapElement;
    'mo-letter-swap': UsaLetterSwapElement;
    'usa-ripple-grid': UsaRippleGridElement;
    'mo-ripple-grid': UsaRippleGridElement;
    'usa-tour': UsaTourElement;
    'mo-tour': UsaTourElement;
    'usa-signature-pad': UsaSignaturePadElement;
    'mo-signature-pad': UsaSignaturePadElement;
    'usa-wheel-picker': UsaWheelPickerElement;
    'mo-wheel-picker': UsaWheelPickerElement;
    'usa-mention-input': UsaMentionInputElement;
    'mo-mention-input': UsaMentionInputElement;
    'usa-emoji-picker': UsaEmojiPickerElement;
    'mo-emoji-picker': UsaEmojiPickerElement;
    'usa-comment-thread': UsaCommentThreadElement;
    'mo-comment-thread': UsaCommentThreadElement;
    'usa-diff-viewer': UsaDiffViewerElement;
    'mo-diff-viewer': UsaDiffViewerElement;
    'usa-line-chart': UsaLineChartElement;
    'mo-line-chart': UsaLineChartElement;
    'usa-funnel-chart': UsaFunnelChartElement;
    'mo-funnel-chart': UsaFunnelChartElement;
    'usa-treemap': UsaTreemapElement;
    'mo-treemap': UsaTreemapElement;
    'usa-gantt': UsaGanttElement;
    'mo-gantt': UsaGanttElement;
    'usa-waffle-chart': UsaWaffleChartElement;
    'mo-waffle-chart': UsaWaffleChartElement;
    'usa-split-flap': UsaSplitFlapElement;
    'mo-split-flap': UsaSplitFlapElement;
    'usa-scratch-card': UsaScratchCardElement;
    'mo-scratch-card': UsaScratchCardElement;
    'usa-page-flip': UsaPageFlipElement;
    'mo-page-flip': UsaPageFlipElement;
    'usa-circular-text': UsaCircularTextElement;
    'mo-circular-text': UsaCircularTextElement;
    'usa-pixel-transition': UsaPixelTransitionElement;
    'mo-pixel-transition': UsaPixelTransitionElement;
    'usa-magnet-lines': UsaMagnetLinesElement;
    'mo-magnet-lines': UsaMagnetLinesElement;
    'usa-text-pressure': UsaTextPressureElement;
    'mo-text-pressure': UsaTextPressureElement;
    'usa-shuffle-grid': UsaShuffleGridElement;
    'mo-shuffle-grid': UsaShuffleGridElement;
    'usa-icon': UsaIconElement;
    'mo-icon': UsaIconElement;
    'usa-icon-picker': UsaIconPickerElement;
    'mo-icon-picker': UsaIconPickerElement;
    'usa-radial-menu': UsaRadialMenuElement;
    'mo-radial-menu': UsaRadialMenuElement;
    'usa-hover-card': UsaHoverCardElement;
    'mo-hover-card': UsaHoverCardElement;
    'usa-toggle-group': UsaToggleGroupElement;
    'mo-toggle-group': UsaToggleGroupElement;
    'usa-time-picker': UsaTimePickerElement;
    'mo-time-picker': UsaTimePickerElement;
    'usa-color-swatches': UsaColorSwatchesElement;
    'mo-color-swatches': UsaColorSwatchesElement;
    'usa-calendar-strip': UsaCalendarStripElement;
    'mo-calendar-strip': UsaCalendarStripElement;
    'usa-comparison-table': UsaComparisonTableElement;
    'mo-comparison-table': UsaComparisonTableElement;
    'usa-radial-bars': UsaRadialBarsElement;
    'mo-radial-bars': UsaRadialBarsElement;
    'usa-bar-race': UsaBarRaceElement;
    'mo-bar-race': UsaBarRaceElement;
    'usa-bullet-chart': UsaBulletChartElement;
    'mo-bullet-chart': UsaBulletChartElement;
    'usa-slope-chart': UsaSlopeChartElement;
    'mo-slope-chart': UsaSlopeChartElement;
    'usa-dot-plot': UsaDotPlotElement;
    'mo-dot-plot': UsaDotPlotElement;
    'usa-micro': UsaMicroElement;
    'mo-micro': UsaMicroElement;
    'usa-micro-switch': UsaMicroSwitchElement;
    'mo-micro-switch': UsaMicroSwitchElement;
    'usa-micro-checkbox': UsaMicroCheckboxElement;
    'mo-micro-checkbox': UsaMicroCheckboxElement;
    'usa-micro-input': UsaMicroInputElement;
    'mo-micro-input': UsaMicroInputElement;
    'usa-micro-button': UsaMicroButtonElement;
    'mo-micro-button': UsaMicroButtonElement;
    'usa-micro-slider': UsaMicroSliderElement;
    'mo-micro-slider': UsaMicroSliderElement;
    'usa-micro-segmented': UsaMicroSegmentedElement;
    'mo-micro-segmented': UsaMicroSegmentedElement;
    'usa-micro-stepper': UsaMicroStepperElement;
    'mo-micro-stepper': UsaMicroStepperElement;
    'usa-spring-like': UsaSpringLikeElement;
    'mo-spring-like': UsaSpringLikeElement;
    'usa-spring-rating': UsaSpringRatingElement;
    'mo-spring-rating': UsaSpringRatingElement;
    'usa-spring-copy': UsaSpringCopyElement;
    'mo-spring-copy': UsaSpringCopyElement;
    'usa-spring-tags': UsaSpringTagsElement;
    'mo-spring-tags': UsaSpringTagsElement;
    'usa-spring-code': UsaSpringCodeElement;
    'mo-spring-code': UsaSpringCodeElement;
    'usa-spring-list': UsaSpringListElement;
    'mo-spring-list': UsaSpringListElement;
    'usa-spring-swipe': UsaSpringSwipeElement;
    'mo-spring-swipe': UsaSpringSwipeElement;
    'usa-spring-toasts': UsaSpringToastsElement;
    'mo-spring-toasts': UsaSpringToastsElement;
    'usa-spring-accordion': UsaSpringAccordionElement;
    'mo-spring-accordion': UsaSpringAccordionElement;
    'usa-spring-counter': UsaSpringCounterElement;
    'mo-spring-counter': UsaSpringCounterElement;
    'usa-spring-collapse': UsaSpringCollapseElement;
    'mo-spring-collapse': UsaSpringCollapseElement;
    'usa-read-more': UsaReadMoreElement;
    'mo-read-more': UsaReadMoreElement;
    'usa-spring-sheet': UsaSpringSheetElement;
    'mo-spring-sheet': UsaSpringSheetElement;
    'usa-spring-pager': UsaSpringPagerElement;
    'mo-spring-pager': UsaSpringPagerElement;
    'usa-elastic-scroll': UsaElasticScrollElement;
    'mo-elastic-scroll': UsaElasticScrollElement;
    'usa-spring-stack': UsaSpringStackElement;
    'mo-spring-stack': UsaSpringStackElement;
    'usa-spring-pip': UsaSpringPipElement;
    'mo-spring-pip': UsaSpringPipElement;
    'usa-spring-island': UsaSpringIslandElement;
    'mo-spring-island': UsaSpringIslandElement;
    'usa-spring-peek': UsaSpringPeekElement;
    'mo-spring-peek': UsaSpringPeekElement;
    'usa-spring-scrollbar': UsaSpringScrollbarElement;
    'mo-spring-scrollbar': UsaSpringScrollbarElement;
    'usa-slide-confirm': UsaSlideConfirmElement;
    'mo-slide-confirm': UsaSlideConfirmElement;
    'usa-spring-chain': UsaSpringChainElement;
    'mo-spring-chain': UsaSpringChainElement;
    'usa-fling-marquee': UsaFlingMarqueeElement;
    'mo-fling-marquee': UsaFlingMarqueeElement;
    'usa-fling-ruler': UsaFlingRulerElement;
    'mo-fling-ruler': UsaFlingRulerElement;
    'usa-fling-dial': UsaFlingDialElement;
    'mo-fling-dial': UsaFlingDialElement;
    'usa-spring-grid': UsaSpringGridElement;
    'mo-spring-grid': UsaSpringGridElement;
    'usa-chat-head': UsaChatHeadElement;
    'mo-chat-head': UsaChatHeadElement;
    'usa-fling-tabs': UsaFlingTabsElement;
    'mo-fling-tabs': UsaFlingTabsElement;
    'usa-swing-sign': UsaSwingSignElement;
    'mo-swing-sign': UsaSwingSignElement;
    'usa-ascii-print': UsaAsciiPrintElement;
    'mo-ascii-print': UsaAsciiPrintElement;
    'usa-dither-gradient': UsaDitherGradientElement;
    'mo-dither-gradient': UsaDitherGradientElement;
    'usa-flashlight-tabs': UsaFlashlightTabsElement;
    'mo-flashlight-tabs': UsaFlashlightTabsElement;
    'usa-edge-glow': UsaEdgeGlowElement;
    'mo-edge-glow': UsaEdgeGlowElement;
    'usa-contents-island': UsaContentsIslandElement;
    'mo-contents-island': UsaContentsIslandElement;
    'usa-stretch-dots': UsaStretchDotsElement;
    'mo-stretch-dots': UsaStretchDotsElement;
    'usa-ink-switch': UsaInkSwitchElement;
    'mo-ink-switch': UsaInkSwitchElement;
    'usa-bloom-toggle': UsaBloomToggleElement;
    'mo-bloom-toggle': UsaBloomToggleElement;
    'usa-rocker-switch': UsaRockerSwitchElement;
    'mo-rocker-switch': UsaRockerSwitchElement;
    'usa-leaf-tabs': UsaLeafTabsElement;
    'mo-leaf-tabs': UsaLeafTabsElement;
    'usa-tide-progress': UsaTideProgressElement;
    'mo-tide-progress': UsaTideProgressElement;
    'usa-pebble-rating': UsaPebbleRatingElement;
    'mo-pebble-rating': UsaPebbleRatingElement;
    'usa-domino-row': UsaDominoRowElement;
    'mo-domino-row': UsaDominoRowElement;
    'usa-flip-coin': UsaFlipCoinElement;
    'mo-flip-coin': UsaFlipCoinElement;
    'usa-elastic-string': UsaElasticStringElement;
    'mo-elastic-string': UsaElasticStringElement;
    'usa-merge-drops': UsaMergeDropsElement;
    'mo-merge-drops': UsaMergeDropsElement;
    'usa-jelly-cube': UsaJellyCubeElement;
    'mo-jelly-cube': UsaJellyCubeElement;
    'usa-scrub-wave': UsaScrubWaveElement;
    'mo-scrub-wave': UsaScrubWaveElement;
    'usa-zoom-slider': UsaZoomSliderElement;
    'mo-zoom-slider': UsaZoomSliderElement;
    'usa-paper-plane': UsaPaperPlaneElement;
    'mo-paper-plane': UsaPaperPlaneElement;
    'usa-talk-buddy': UsaTalkBuddyElement;
    'mo-talk-buddy': UsaTalkBuddyElement;
    'usa-peek-buddy': UsaPeekBuddyElement;
    'mo-peek-buddy': UsaPeekBuddyElement;
    'usa-float-bubbles': UsaFloatBubblesElement;
    'mo-float-bubbles': UsaFloatBubblesElement;
    'usa-peel-card': UsaPeelCardElement;
    'mo-peel-card': UsaPeelCardElement;
    'usa-tile-toss': UsaTileTossElement;
    'mo-tile-toss': UsaTileTossElement;
    'usa-mochi-jump': UsaMochiJumpElement;
    'mo-mochi-jump': UsaMochiJumpElement;
    'usa-twin-title': UsaTwinTitleElement;
    'mo-twin-title': UsaTwinTitleElement;
    'usa-follow-eyes': UsaFollowEyesElement;
    'mo-follow-eyes': UsaFollowEyesElement;
    'usa-rotary-dial': UsaRotaryDialElement;
    'mo-rotary-dial': UsaRotaryDialElement;
    'usa-cassette-tape': UsaCassetteTapeElement;
    'mo-cassette-tape': UsaCassetteTapeElement;
    'usa-polaroid-print': UsaPolaroidPrintElement;
    'mo-polaroid-print': UsaPolaroidPrintElement;
    'usa-radio-tuner': UsaRadioTunerElement;
    'mo-radio-tuner': UsaRadioTunerElement;
    'usa-nixie-tube': UsaNixieTubeElement;
    'mo-nixie-tube': UsaNixieTubeElement;
    'usa-metronome': UsaMetronomeElement;
    'mo-metronome': UsaMetronomeElement;
    'usa-label-maker': UsaLabelMakerElement;
    'mo-label-maker': UsaLabelMakerElement;
    'usa-tape-measure': UsaTapeMeasureElement;
    'mo-tape-measure': UsaTapeMeasureElement;
    'usa-newton-cradle': UsaNewtonCradleElement;
    'mo-newton-cradle': UsaNewtonCradleElement;
    'usa-snow-globe': UsaSnowGlobeElement;
    'mo-snow-globe': UsaSnowGlobeElement;
    'usa-rubber-stamp': UsaRubberStampElement;
    'mo-rubber-stamp': UsaRubberStampElement;
    'usa-hourglass': UsaHourglassElement;
    'mo-hourglass': UsaHourglassElement;
    'usa-dice-roll': UsaDiceRollElement;
    'mo-dice-roll': UsaDiceRollElement;
    'usa-fortune-cookie': UsaFortuneCookieElement;
    'mo-fortune-cookie': UsaFortuneCookieElement;
    'usa-sand-rake': UsaSandRakeElement;
    'mo-sand-rake': UsaSandRakeElement;
    'usa-tear-pad': UsaTearPadElement;
    'mo-tear-pad': UsaTearPadElement;
    'usa-bell-toggle': UsaBellToggleElement;
    'mo-bell-toggle': UsaBellToggleElement;
    'usa-tristate-check': UsaTristateCheckElement;
    'mo-tristate-check': UsaTristateCheckElement;
    'usa-scatter-field': UsaScatterFieldElement;
    'mo-scatter-field': UsaScatterFieldElement;
    'usa-lens-stack': UsaLensStackElement;
    'mo-lens-stack': UsaLensStackElement;
    'usa-iris-diaphragm': UsaIrisDiaphragmElement;
    'mo-iris-diaphragm': UsaIrisDiaphragmElement;
    'usa-contour-relief': UsaContourReliefElement;
    'mo-contour-relief': UsaContourReliefElement;
    'usa-select': UsaSelectElement;
    'mo-select': UsaSelectElement;
    'usa-combobox': UsaComboboxElement;
    'mo-combobox': UsaComboboxElement;
    'usa-multi-select': UsaMultiSelectElement;
    'mo-multi-select': UsaMultiSelectElement;
    'usa-textarea': UsaTextareaElement;
    'mo-textarea': UsaTextareaElement;
    'usa-search-field': UsaSearchFieldElement;
    'mo-search-field': UsaSearchFieldElement;
    'usa-form-stepper': UsaFormStepperElement;
    'mo-form-stepper': UsaFormStepperElement;
    'usa-number-stepper': UsaNumberStepperElement;
    'mo-number-stepper': UsaNumberStepperElement;
    'usa-password': UsaPasswordElement;
    'mo-password': UsaPasswordElement;
    'usa-range-slider': UsaRangeSliderElement;
    'mo-range-slider': UsaRangeSliderElement;
    'usa-consent': UsaConsentElement;
    'mo-consent': UsaConsentElement;
    'usa-cta-popup': UsaCtaPopupElement;
    'mo-cta-popup': UsaCtaPopupElement;
    'usa-validation-summary': UsaValidationSummaryElement;
    'mo-validation-summary': UsaValidationSummaryElement;
    'usa-gravity-well': UsaGravityWellElement;
    'mo-gravity-well': UsaGravityWellElement;
    'usa-liquid-metal': UsaLiquidMetalElement;
    'mo-liquid-metal': UsaLiquidMetalElement;
    'usa-reaction-field': UsaReactionFieldElement;
    'mo-reaction-field': UsaReactionFieldElement;
    'usa-ink-flow': UsaInkFlowElement;
    'mo-ink-flow': UsaInkFlowElement;
    'usa-fluid-type': UsaFluidTypeElement;
    'mo-fluid-type': UsaFluidTypeElement;
    'usa-magnetic-field': UsaMagneticFieldElement;
    'mo-magnetic-field': UsaMagneticFieldElement;
    'usa-elastic-mesh': UsaElasticMeshElement;
    'mo-elastic-mesh': UsaElasticMeshElement;
    'usa-spring-lab': UsaSpringLabElement;
    'mo-spring-lab': UsaSpringLabElement;
    'usa-bezier-lab': UsaBezierLabElement;
    'mo-bezier-lab': UsaBezierLabElement;
    'usa-text-loupe': UsaTextLoupeElement;
    'mo-text-loupe': UsaTextLoupeElement;
    'usa-revision-reveal': UsaRevisionRevealElement;
    'mo-revision-reveal': UsaRevisionRevealElement;
    'usa-hold-action': UsaHoldActionElement;
    'mo-hold-action': UsaHoldActionElement;
    'usa-scrub-number': UsaScrubNumberElement;
    'mo-scrub-number': UsaScrubNumberElement;
    'usa-flight-status': UsaFlightStatusElement;
    'mo-flight-status': UsaFlightStatusElement;
    'usa-transit-progress': UsaTransitProgressElement;
    'mo-transit-progress': UsaTransitProgressElement;
    'usa-sun-timeline': UsaSunTimelineElement;
    'mo-sun-timeline': UsaSunTimelineElement;
    'usa-delivery-tracker': UsaDeliveryTrackerElement;
    'mo-delivery-tracker': UsaDeliveryTrackerElement;
    'usa-glucose-sparkline': UsaGlucoseSparklineElement;
    'mo-glucose-sparkline': UsaGlucoseSparklineElement;
    'usa-coffee-timer': UsaCoffeeTimerElement;
    'mo-coffee-timer': UsaCoffeeTimerElement;
    'usa-vital-wave': UsaVitalWaveElement;
    'mo-vital-wave': UsaVitalWaveElement;
    'usa-orbit-pass': UsaOrbitPassElement;
    'mo-orbit-pass': UsaOrbitPassElement;
    'usa-meter-countdown': UsaMeterCountdownElement;
    'mo-meter-countdown': UsaMeterCountdownElement;
    'usa-race-telemetry': UsaRaceTelemetryElement;
    'mo-race-telemetry': UsaRaceTelemetryElement;
    'usa-workout-player': UsaWorkoutPlayerElement;
    'mo-workout-player': UsaWorkoutPlayerElement;
    'usa-status-pill': UsaStatusPillElement;
    'mo-status-pill': UsaStatusPillElement;
    'usa-ride-status': UsaRideStatusElement;
    'mo-ride-status': UsaRideStatusElement;
    'usa-route-sparkline': UsaRouteSparklineElement;
    'mo-route-sparkline': UsaRouteSparklineElement;
    'usa-activity-wall': UsaActivityWallElement;
    'mo-activity-wall': UsaActivityWallElement;
    'usa-luminous-switch': UsaLuminousSwitchElement;
    'mo-luminous-switch': UsaLuminousSwitchElement;
    'usa-particle-icon': UsaParticleIconElement;
    'mo-particle-icon': UsaParticleIconElement;
    'usa-particle-button': UsaParticleButtonElement;
    'mo-particle-button': UsaParticleButtonElement;
    'usa-halo-segmented': UsaHaloSegmentedElement;
    'mo-halo-segmented': UsaHaloSegmentedElement;
    'usa-halo-slider': UsaHaloSliderElement;
    'mo-halo-slider': UsaHaloSliderElement;
    'usa-orbit-progress': UsaOrbitProgressElement;
    'mo-orbit-progress': UsaOrbitProgressElement;
    'usa-carousel': UsaCarouselElement;
    'usa-mega-menu': UsaMegaMenuElement;
    'mo-mega-menu': UsaMegaMenuElement;
    'usa-nav-flyout': UsaNavFlyoutElement;
    'mo-nav-flyout': UsaNavFlyoutElement;
    'usa-fullscreen-menu': UsaFullscreenMenuElement;
    'mo-fullscreen-menu': UsaFullscreenMenuElement;
    'usa-breadcrumbs': UsaBreadcrumbsElement;
    'mo-breadcrumbs': UsaBreadcrumbsElement;
    'usa-tab-bar': UsaTabBarElement;
    'usa-disclosure': UsaDisclosureElement;
    'usa-stories': UsaStoriesElement;
    'usa-toast-stack': UsaToastStackElement;
    'usa-modal': UsaModalElement;
    'usa-sheet': UsaSheetElement;
    'usa-menu': UsaMenuElement;
    'usa-progress-ring': UsaProgressRingElement;
    'usa-odometer': UsaOdometerElement;
    'usa-skeleton-reveal': UsaSkeletonRevealElement;
    'usa-star-rating': UsaStarRatingElement;
    'usa-milestones': UsaMilestonesElement;
    'usa-masonry-flow': UsaMasonryFlowElement;
    'usa-compare': UsaCompareElement;
    'usa-cube-gallery': UsaCubeGalleryElement;
    'usa-dock': UsaDockElement;
    'usa-nav-morph': UsaNavMorphElement;
    'usa-menu-toggle': UsaMenuToggleElement;
    'usa-tip': UsaTipElement;
    'usa-stepper': UsaStepperElement;
    'usa-pagination': UsaPaginationElement;
    'usa-segmented': UsaSegmentedElement;
    'usa-switch': UsaSwitchElement;
    'usa-kanban': UsaKanbanElement;
    'usa-swipe-deck': UsaSwipeDeckElement;
    'usa-weather-card': UsaWeatherCardElement;
    'usa-pull-cord': UsaPullCordElement;
    'usa-date-picker': UsaDatePickerElement;
    'usa-color-picker': UsaColorPickerElement;
    'usa-file-drop': UsaFileDropElement;
    'usa-keyframe-editor': UsaKeyframeEditorElement;
    'usa-music-player': UsaMusicPlayerElement;
    'usa-volume-knob': UsaVolumeKnobElement;
    'usa-equalizer': UsaEqualizerElement;
    'usa-lyrics': UsaLyricsElement;
    'usa-bar-chart': UsaBarChartElement;
    'usa-gauge': UsaGaugeElement;
    'usa-sparkline': UsaSparklineElement;
    'usa-kpi': UsaKpiElement;
    'usa-add-to-cart': UsaAddToCartElement;
    'usa-cart-drawer': UsaCartDrawerElement;
    'usa-product-gallery': UsaProductGalleryElement;
    'usa-countdown': UsaCountdownElement;
    'usa-message-list': UsaMessageListElement;
    'usa-reactions': UsaReactionsElement;
    'usa-notification-bell': UsaNotificationBellElement;
    'usa-presence': UsaPresenceElement;
    'usa-leaderboard': UsaLeaderboardElement;
    'usa-xp-bar': UsaXpBarElement;
    'usa-badge-wall': UsaBadgeWallElement;
    'usa-prize-wheel': UsaPrizeWheelElement;
    'usa-globe': UsaGlobeElement;
    'usa-location-card': UsaLocationCardElement;
    'usa-field': UsaFieldElement;
    'usa-otp': UsaOtpElement;
    'usa-upload-progress': UsaUploadProgressElement;
    'usa-chat-composer': UsaChatComposerElement;
    'usa-suggestion-chips': UsaSuggestionChipsElement;
    'usa-voice-button': UsaVoiceButtonElement;
    'usa-command-palette': UsaCommandPaletteElement;
    'usa-shortcut': UsaShortcutElement;
    'usa-clock-control': UsaClockControlElement;
    'usa-hydrate': UsaHydrateElement;
    'usa-red-envelope': UsaRedEnvelopeElement;
    'usa-festival-banner': UsaFestivalBannerElement;
    'usa-terminal': UsaTerminalElement;
    'usa-retro-button': UsaRetroButtonElement;
    'usa-organic-card': UsaOrganicCardElement;
    'usa-liquid-nav': UsaLiquidNavElement;
    'usa-hud-panel': UsaHudPanelElement;
    'usa-radar': UsaRadarElement;
    'usa-sticky-wall': UsaStickyWallElement;
    'usa-sketch-chart': UsaSketchChartElement;
    'usa-theme-switcher': UsaThemeSwitcherElement;
    'usa-theme-surface': UsaThemeSurfaceElement;
    'usa-gyro-card': UsaGyroCardElement;
    'usa-gesture-sticker': UsaGestureStickerElement;
    'usa-panorama': UsaPanoramaElement;
    'usa-spatial-card': UsaSpatialCardElement;
    'usa-code-export': UsaCodeExportElement;
    'usa-prop-panel': UsaPropPanelElement;
    'usa-motion': UsaMotionElement;
    'usa-plugin-store': UsaPluginStoreElement;
    'usa-chapter-nav': UsaChapterNavElement;
    'usa-scene': UsaSceneElement;
    'usa-lottie': UsaLottieElement;
    'usa-lottie-icon': UsaLottieIconElement;
    'usa-gen-art': UsaGenArtElement;
    'usa-bg-generator': UsaBgGeneratorElement;
    'usa-video-card': UsaVideoCardElement;
    'usa-hero-video': UsaHeroVideoElement;
    'usa-motion-prefs': UsaMotionPrefsElement;
    'usa-pause-all': UsaPauseAllElement;
    'usa-perf-monitor': UsaPerfMonitorElement;
    'usa-worker-canvas': UsaWorkerCanvasElement;
    'usa-motion-spec': UsaMotionSpecElement;
    'usa-native-preview': UsaNativePreviewElement;
    'usa-plugin-card': UsaPluginCardElement;
    'usa-install-button': UsaInstallButtonElement;
    'usa-scroll-scene': UsaScrollSceneElement;
    'usa-motion-inspector': UsaMotionInspectorElement;
    'usa-route-transition': UsaRouteTransitionElement;
    'usa-text-splitter': UsaTextSplitterElement;
    'usa-scroll-ring': UsaScrollRingElement;
    'usa-parallax-layers': UsaParallaxLayersElement;
    'usa-smooth-scroll': UsaSmoothScrollElement;
    'usa-gl-scene': UsaGlSceneElement;
    'usa-gpu-particles': UsaGpuParticlesElement;
    'usa-shader-backdrop': UsaShaderBackdropElement;
    'usa-lottie-player': UsaLottiePlayerElement;
    'usa-rive': UsaRiveElement;
    'usa-token-editor': UsaTokenEditorElement;
    'usa-physics-playground': UsaPhysicsPlaygroundElement;
    'usa-motion-prompt': UsaMotionPromptElement;
  }
}
