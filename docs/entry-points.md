# Per-component entry points (10.9)

Load one component instead of a whole group. Every `<usa-*>` widget has its own subpath `motionary/widgets/<name>` (the tag without `usa-`), and every 6.x+ effect has `motionary/effects/<name>`. An entry registers **only its own tag** (or effect) — verified in CI for every entry — and has a measured gzip size (`size-budget.json`; no enforced cap).

```js
import { defineToastStack } from 'motionary/widgets/toast-stack';
defineToastStack(); // registers <usa-toast-stack> only
import { registerPearlescent } from 'motionary/effects/pearlescent';
import { defineFx } from 'motionary/components/fx';
registerPearlescent(); defineFx(); // <usa-fx effect="pearlescent">
```

Notes: an effect entry imports its pack file (the effects of a pack share helpers), so its size is the pack’s, not the whole 6.x set. Runtime-powered widgets still need their prerequisites (`use(…)`, see the Requires badge). The group entries (`motionary/components/widgets`, `/fx2`, `/lite`) are unchanged.

## Widgets (543)

| Tag | Import | Define |
|---|---|---|
| `<usa-carousel>` | `motionary/widgets/carousel` | `defineCarousel()` |
| `<usa-tab-bar>` | `motionary/widgets/tab-bar` | `defineTabBar()` |
| `<usa-disclosure>` | `motionary/widgets/disclosure` | `defineDisclosure()` |
| `<usa-stories>` | `motionary/widgets/stories` | `defineStories()` |
| `<usa-toast-stack>` | `motionary/widgets/toast-stack` | `defineToastStack()` |
| `<usa-modal>` | `motionary/widgets/modal` | `defineModal()` |
| `<usa-sheet>` | `motionary/widgets/sheet` | `defineSheet()` |
| `<usa-menu>` | `motionary/widgets/menu` | `defineMenu()` |
| `<usa-progress-ring>` | `motionary/widgets/progress-ring` | `defineProgressRing()` |
| `<usa-odometer>` | `motionary/widgets/odometer` | `defineOdometer()` |
| `<usa-skeleton-reveal>` | `motionary/widgets/skeleton-reveal` | `defineSkeletonReveal()` |
| `<usa-star-rating>` | `motionary/widgets/star-rating` | `defineStarRating()` |
| `<usa-milestones>` | `motionary/widgets/milestones` | `defineMilestones()` |
| `<usa-masonry-flow>` | `motionary/widgets/masonry-flow` | `defineMasonryFlow()` |
| `<usa-compare>` | `motionary/widgets/compare` | `defineCompare()` |
| `<usa-cube-gallery>` | `motionary/widgets/cube-gallery` | `defineCubeGallery()` |
| `<usa-dock>` | `motionary/widgets/dock` | `defineDock()` |
| `<usa-nav-morph>` | `motionary/widgets/nav-morph` | `defineNavMorph()` |
| `<usa-menu-toggle>` | `motionary/widgets/menu-toggle` | `defineMenuToggle()` |
| `<usa-tip>` | `motionary/widgets/tip` | `defineTip()` |
| `<usa-stepper>` | `motionary/widgets/stepper` | `defineStepper()` |
| `<usa-pagination>` | `motionary/widgets/pagination` | `definePagination()` |
| `<usa-segmented>` | `motionary/widgets/segmented` | `defineSegmented()` |
| `<usa-switch>` | `motionary/widgets/switch` | `defineSwitch()` |
| `<usa-kanban>` | `motionary/widgets/kanban` | `defineKanban()` |
| `<usa-swipe-deck>` | `motionary/widgets/swipe-deck` | `defineSwipeDeck()` |
| `<usa-weather-card>` | `motionary/widgets/weather-card` | `defineWeatherCard()` |
| `<usa-pull-cord>` | `motionary/widgets/pull-cord` | `definePullCord()` |
| `<usa-date-picker>` | `motionary/widgets/date-picker` | `defineDatePicker()` |
| `<usa-color-picker>` | `motionary/widgets/color-picker` | `defineColorPicker()` |
| `<usa-file-drop>` | `motionary/widgets/file-drop` | `defineFileDrop()` |
| `<usa-keyframe-editor>` | `motionary/widgets/keyframe-editor` | `defineKeyframeEditor()` |
| `<usa-music-player>` | `motionary/widgets/music-player` | `defineMusicPlayer()` |
| `<usa-volume-knob>` | `motionary/widgets/volume-knob` | `defineVolumeKnob()` |
| `<usa-equalizer>` | `motionary/widgets/equalizer` | `defineEqualizer()` |
| `<usa-lyrics>` | `motionary/widgets/lyrics` | `defineLyrics()` |
| `<usa-bar-chart>` | `motionary/widgets/bar-chart` | `defineBarChart()` |
| `<usa-gauge>` | `motionary/widgets/gauge` | `defineGauge()` |
| `<usa-sparkline>` | `motionary/widgets/sparkline` | `defineSparkline()` |
| `<usa-kpi>` | `motionary/widgets/kpi` | `defineKpi()` |
| `<usa-add-to-cart>` | `motionary/widgets/add-to-cart` | `defineAddToCart()` |
| `<usa-cart-drawer>` | `motionary/widgets/cart-drawer` | `defineCartDrawer()` |
| `<usa-product-gallery>` | `motionary/widgets/product-gallery` | `defineProductGallery()` |
| `<usa-countdown>` | `motionary/widgets/countdown` | `defineCountdown()` |
| `<usa-message-list>` | `motionary/widgets/message-list` | `defineMessageList()` |
| `<usa-reactions>` | `motionary/widgets/reactions` | `defineReactions()` |
| `<usa-notification-bell>` | `motionary/widgets/notification-bell` | `defineNotificationBell()` |
| `<usa-presence>` | `motionary/widgets/presence` | `definePresence()` |
| `<usa-leaderboard>` | `motionary/widgets/leaderboard` | `defineLeaderboard()` |
| `<usa-xp-bar>` | `motionary/widgets/xp-bar` | `defineXpBar()` |
| `<usa-badge-wall>` | `motionary/widgets/badge-wall` | `defineBadgeWall()` |
| `<usa-prize-wheel>` | `motionary/widgets/prize-wheel` | `definePrizeWheel()` |
| `<usa-globe>` | `motionary/widgets/globe` | `defineGlobe()` |
| `<usa-location-card>` | `motionary/widgets/location-card` | `defineLocationCard()` |
| `<usa-field>` | `motionary/widgets/field` | `defineField()` |
| `<usa-otp>` | `motionary/widgets/otp` | `defineOtp()` |
| `<usa-upload-progress>` | `motionary/widgets/upload-progress` | `defineUploadProgress()` |
| `<usa-chat-composer>` | `motionary/widgets/chat-composer` | `defineChatComposer()` |
| `<usa-suggestion-chips>` | `motionary/widgets/suggestion-chips` | `defineSuggestionChips()` |
| `<usa-voice-button>` | `motionary/widgets/voice-button` | `defineVoiceButton()` |
| `<usa-command-palette>` | `motionary/widgets/command-palette` | `defineCommandPalette()` |
| `<usa-shortcut>` | `motionary/widgets/shortcut` | `defineShortcut()` |
| `<usa-clock-control>` | `motionary/widgets/clock-control` | `defineClockControl()` |
| `<usa-hydrate>` | `motionary/widgets/hydrate` | `defineHydrate()` |
| `<usa-red-envelope>` | `motionary/widgets/red-envelope` | `defineRedEnvelope()` |
| `<usa-festival-banner>` | `motionary/widgets/festival-banner` | `defineFestivalBanner()` |
| `<usa-terminal>` | `motionary/widgets/terminal` | `defineTerminal()` |
| `<usa-retro-button>` | `motionary/widgets/retro-button` | `defineRetroButton()` |
| `<usa-organic-card>` | `motionary/widgets/organic-card` | `defineOrganicCard()` |
| `<usa-liquid-nav>` | `motionary/widgets/liquid-nav` | `defineLiquidNav()` |
| `<usa-hud-panel>` | `motionary/widgets/hud-panel` | `defineHudPanel()` |
| `<usa-radar>` | `motionary/widgets/radar` | `defineRadar()` |
| `<usa-sticky-wall>` | `motionary/widgets/sticky-wall` | `defineStickyWall()` |
| `<usa-sketch-chart>` | `motionary/widgets/sketch-chart` | `defineSketchChart()` |
| `<usa-theme-switcher>` | `motionary/widgets/theme-switcher` | `defineThemeSwitcher()` |
| `<usa-theme-surface>` | `motionary/widgets/theme-surface` | `defineThemeSurface()` |
| `<usa-gyro-card>` | `motionary/widgets/gyro-card` | `defineGyroCard()` |
| `<usa-gesture-sticker>` | `motionary/widgets/gesture-sticker` | `defineGestureSticker()` |
| `<usa-panorama>` | `motionary/widgets/panorama` | `definePanorama()` |
| `<usa-spatial-card>` | `motionary/widgets/spatial-card` | `defineSpatialCard()` |
| `<usa-code-export>` | `motionary/widgets/code-export` | `defineCodeExport()` |
| `<usa-prop-panel>` | `motionary/widgets/prop-panel` | `definePropPanel()` |
| `<usa-motion>` | `motionary/widgets/motion` | `defineMotion()` |
| `<usa-plugin-store>` | `motionary/widgets/plugin-store` | `definePluginStore()` |
| `<usa-chapter-nav>` | `motionary/widgets/chapter-nav` | `defineChapterNav()` |
| `<usa-scene>` | `motionary/widgets/scene` | `defineScene()` |
| `<usa-lottie>` | `motionary/widgets/lottie` | `defineLottie()` |
| `<usa-lottie-icon>` | `motionary/widgets/lottie-icon` | `defineLottieIcon()` |
| `<usa-gen-art>` | `motionary/widgets/gen-art` | `defineGenArt()` |
| `<usa-bg-generator>` | `motionary/widgets/bg-generator` | `defineBgGenerator()` |
| `<usa-video-card>` | `motionary/widgets/video-card` | `defineVideoCard()` |
| `<usa-hero-video>` | `motionary/widgets/hero-video` | `defineHeroVideo()` |
| `<usa-motion-prefs>` | `motionary/widgets/motion-prefs` | `defineMotionPrefs()` |
| `<usa-pause-all>` | `motionary/widgets/pause-all` | `definePauseAll()` |
| `<usa-perf-monitor>` | `motionary/widgets/perf-monitor` | `definePerfMonitor()` |
| `<usa-worker-canvas>` | `motionary/widgets/worker-canvas` | `defineWorkerCanvas()` |
| `<usa-motion-spec>` | `motionary/widgets/motion-spec` | `defineMotionSpec()` |
| `<usa-native-preview>` | `motionary/widgets/native-preview` | `defineNativePreview()` |
| `<usa-plugin-card>` | `motionary/widgets/plugin-card` | `definePluginCard()` |
| `<usa-install-button>` | `motionary/widgets/install-button` | `defineInstallButton()` |
| `<usa-scroll-scene>` | `motionary/widgets/scroll-scene` | `defineScrollScene()` |
| `<usa-motion-inspector>` | `motionary/widgets/motion-inspector` | `defineMotionInspector()` |
| `<usa-route-transition>` | `motionary/widgets/route-transition` | `defineRouteTransition()` |
| `<usa-text-splitter>` | `motionary/widgets/text-splitter` | `defineTextSplitter()` |
| `<usa-scroll-ring>` | `motionary/widgets/scroll-ring` | `defineScrollRing()` |
| `<usa-parallax-layers>` | `motionary/widgets/parallax-layers` | `defineParallaxLayers()` |
| `<usa-smooth-scroll>` | `motionary/widgets/smooth-scroll` | `defineSmoothScroll()` |
| `<usa-gl-scene>` | `motionary/widgets/gl-scene` | `defineGlScene()` |
| `<usa-gpu-particles>` | `motionary/widgets/gpu-particles` | `defineGpuParticles()` |
| `<usa-shader-backdrop>` | `motionary/widgets/shader-backdrop` | `defineShaderBackdrop()` |
| `<usa-lottie-player>` | `motionary/widgets/lottie-player` | `defineLottiePlayer()` |
| `<usa-rive>` | `motionary/widgets/rive` | `defineRive()` |
| `<usa-token-editor>` | `motionary/widgets/token-editor` | `defineTokenEditor()` |
| `<usa-physics-playground>` | `motionary/widgets/physics-playground` | `definePhysicsPlayground()` |
| `<usa-motion-prompt>` | `motionary/widgets/motion-prompt` | `defineMotionPrompt()` |
| `<usa-mega-menu>` | `motionary/widgets/mega-menu` | `defineMegaMenu()` |
| `<usa-nav-flyout>` | `motionary/widgets/nav-flyout` | `defineNavFlyout()` |
| `<usa-fullscreen-menu>` | `motionary/widgets/fullscreen-menu` | `defineFullscreenMenu()` |
| `<usa-breadcrumbs>` | `motionary/widgets/breadcrumbs` | `defineBreadcrumbs()` |
| `<usa-file-tree>` | `motionary/widgets/file-tree` | `defineFileTree()` |
| `<usa-download-menu>` | `motionary/widgets/download-menu` | `defineDownloadMenu()` |
| `<usa-title-sequence>` | `motionary/widgets/title-sequence` | `defineTitleSequence()` |
| `<usa-watch-crown>` | `motionary/widgets/watch-crown` | `defineWatchCrown()` |
| `<usa-vernier-caliper>` | `motionary/widgets/vernier-caliper` | `defineVernierCaliper()` |
| `<usa-drafting-compass>` | `motionary/widgets/drafting-compass` | `defineDraftingCompass()` |
| `<usa-slide-rule>` | `motionary/widgets/slide-rule` | `defineSlideRule()` |
| `<usa-sewing-machine>` | `motionary/widgets/sewing-machine` | `defineSewingMachine()` |
| `<usa-thread-tension>` | `motionary/widgets/thread-tension` | `defineThreadTension()` |
| `<usa-steam-iron>` | `motionary/widgets/steam-iron` | `defineSteamIron()` |
| `<usa-bobbin-winder>` | `motionary/widgets/bobbin-winder` | `defineBobbinWinder()` |
| `<usa-seam-gauge>` | `motionary/widgets/seam-gauge` | `defineSeamGauge()` |
| `<usa-size-chart>` | `motionary/widgets/size-chart` | `defineSizeChart()` |
| `<usa-fabric-bolt>` | `motionary/widgets/fabric-bolt` | `defineFabricBolt()` |
| `<usa-embroidery-hoop>` | `motionary/widgets/embroidery-hoop` | `defineEmbroideryHoop()` |
| `<usa-knitting-counter>` | `motionary/widgets/knitting-counter` | `defineKnittingCounter()` |
| `<usa-button-gauge>` | `motionary/widgets/button-gauge` | `defineButtonGauge()` |
| `<usa-grainline>` | `motionary/widgets/grainline` | `defineGrainline()` |
| `<usa-button-sewing>` | `motionary/widgets/button-sewing` | `defineButtonSewing()` |
| `<usa-enlarger-timer>` | `motionary/widgets/enlarger-timer` | `defineEnlargerTimer()` |
| `<usa-safelight>` | `motionary/widgets/safelight` | `defineSafelight()` |
| `<usa-process-trays>` | `motionary/widgets/process-trays` | `defineProcessTrays()` |
| `<usa-film-advance>` | `motionary/widgets/film-advance` | `defineFilmAdvance()` |
| `<usa-step-wedge>` | `motionary/widgets/step-wedge` | `defineStepWedge()` |
| `<usa-negative-carrier>` | `motionary/widgets/negative-carrier` | `defineNegativeCarrier()` |
| `<usa-test-strip>` | `motionary/widgets/test-strip` | `defineTestStrip()` |
| `<usa-lens-aperture>` | `motionary/widgets/lens-aperture` | `defineLensAperture()` |
| `<usa-chem-thermometer>` | `motionary/widgets/chem-thermometer` | `defineChemThermometer()` |
| `<usa-enlarging-easel>` | `motionary/widgets/enlarging-easel` | `defineEnlargingEasel()` |
| `<usa-paper-trimmer>` | `motionary/widgets/paper-trimmer` | `definePaperTrimmer()` |
| `<usa-paper-safe>` | `motionary/widgets/paper-safe` | `definePaperSafe()` |
| `<usa-postage-scale>` | `motionary/widgets/postage-scale` | `definePostageScale()` |
| `<usa-wax-seal>` | `motionary/widgets/wax-seal` | `defineWaxSeal()` |
| `<usa-postmark>` | `motionary/widgets/postmark` | `definePostmark()` |
| `<usa-pigeonholes>` | `motionary/widgets/pigeonholes` | `definePigeonholes()` |
| `<usa-po-box>` | `motionary/widgets/po-box` | `definePoBox()` |
| `<usa-stamp-sheet>` | `motionary/widgets/stamp-sheet` | `defineStampSheet()` |
| `<usa-franking-meter>` | `motionary/widgets/franking-meter` | `defineFrankingMeter()` |
| `<usa-pneumatic-tube>` | `motionary/widgets/pneumatic-tube` | `definePneumaticTube()` |
| `<usa-parcel-twine>` | `motionary/widgets/parcel-twine` | `defineParcelTwine()` |
| `<usa-letter-opener>` | `motionary/widgets/letter-opener` | `defineLetterOpener()` |
| `<usa-mail-bag>` | `motionary/widgets/mail-bag` | `defineMailBag()` |
| `<usa-mail-slot>` | `motionary/widgets/mail-slot` | `defineMailSlot()` |
| `<usa-glass-folder>` | `motionary/widgets/glass-folder` | `defineGlassFolder()` |
| `<usa-sand-player>` | `motionary/widgets/sand-player` | `defineSandPlayer()` |
| `<usa-frost-card>` | `motionary/widgets/frost-card` | `defineFrostCard()` |
| `<usa-studio-rail>` | `motionary/widgets/studio-rail` | `defineStudioRail()` |
| `<usa-fluted-glass>` | `motionary/widgets/fluted-glass` | `defineFlutedGlass()` |
| `<usa-particle-orb>` | `motionary/widgets/particle-orb` | `defineParticleOrb()` |
| `<usa-compass>` | `motionary/widgets/compass` | `defineCompass()` |
| `<usa-barometer>` | `motionary/widgets/barometer` | `defineBarometer()` |
| `<usa-rain-gauge>` | `motionary/widgets/rain-gauge` | `defineRainGauge()` |
| `<usa-anemometer>` | `motionary/widgets/anemometer` | `defineAnemometer()` |
| `<usa-sundial>` | `motionary/widgets/sundial` | `defineSundial()` |
| `<usa-campfire>` | `motionary/widgets/campfire` | `defineCampfire()` |
| `<usa-star-finder>` | `motionary/widgets/star-finder` | `defineStarFinder()` |
| `<usa-trail-map>` | `motionary/widgets/trail-map` | `defineTrailMap()` |
| `<usa-lantern>` | `motionary/widgets/lantern` | `defineLantern()` |
| `<usa-kite>` | `motionary/widgets/kite` | `defineKite()` |
| `<usa-binoculars>` | `motionary/widgets/binoculars` | `defineBinoculars()` |
| `<usa-firefly-jar>` | `motionary/widgets/firefly-jar` | `defineFireflyJar()` |
| `<usa-line-loop>` | `motionary/widgets/line-loop` | `defineLineLoop()` |
| `<usa-light-loader>` | `motionary/widgets/light-loader` | `defineLightLoader()` |
| `<usa-pixel-status>` | `motionary/widgets/pixel-status` | `definePixelStatus()` |
| `<usa-agent-run>` | `motionary/widgets/agent-run` | `defineAgentRun()` |
| `<usa-dot-matrix-gen>` | `motionary/widgets/dot-matrix-gen` | `defineDotMatrixGen()` |
| `<usa-agent-desk>` | `motionary/widgets/agent-desk` | `defineAgentDesk()` |
| `<usa-moment-tile>` | `motionary/widgets/moment-tile` | `defineMomentTile()` |
| `<usa-moment-grid>` | `motionary/widgets/moment-grid` | `defineMomentGrid()` |
| `<usa-light-study>` | `motionary/widgets/light-study` | `defineLightStudy()` |
| `<usa-drop-control>` | `motionary/widgets/drop-control` | `defineDropControl()` |
| `<usa-cable-connect>` | `motionary/widgets/cable-connect` | `defineCableConnect()` |
| `<usa-warm-moment>` | `motionary/widgets/warm-moment` | `defineWarmMoment()` |
| `<usa-fluff-mascot>` | `motionary/widgets/fluff-mascot` | `defineFluffMascot()` |
| `<usa-jelly-switch>` | `motionary/widgets/jelly-switch` | `defineJellySwitch()` |
| `<usa-tick-gauge>` | `motionary/widgets/tick-gauge` | `defineTickGauge()` |
| `<usa-peel-button>` | `motionary/widgets/peel-button` | `definePeelButton()` |
| `<usa-refract-bar>` | `motionary/widgets/refract-bar` | `defineRefractBar()` |
| `<usa-glance-card>` | `motionary/widgets/glance-card` | `defineGlanceCard()` |
| `<usa-flow-edge>` | `motionary/widgets/flow-edge` | `defineFlowEdge()` |
| `<usa-ribbon-player>` | `motionary/widgets/ribbon-player` | `defineRibbonPlayer()` |
| `<usa-download-glow>` | `motionary/widgets/download-glow` | `defineDownloadGlow()` |
| `<usa-bunny-state>` | `motionary/widgets/bunny-state` | `defineBunnyState()` |
| `<usa-paw-refresh>` | `motionary/widgets/paw-refresh` | `definePawRefresh()` |
| `<usa-candle>` | `motionary/widgets/candle` | `defineCandle()` |
| `<usa-lava-lamp>` | `motionary/widgets/lava-lamp` | `defineLavaLamp()` |
| `<usa-breath-guide>` | `motionary/widgets/breath-guide` | `defineBreathGuide()` |
| `<usa-heart-monitor>` | `motionary/widgets/heart-monitor` | `defineHeartMonitor()` |
| `<usa-houseplant>` | `motionary/widgets/houseplant` | `defineHouseplant()` |
| `<usa-wind-chime>` | `motionary/widgets/wind-chime` | `defineWindChime()` |
| `<usa-lighthouse>` | `motionary/widgets/lighthouse` | `defineLighthouse()` |
| `<usa-tea-cup>` | `motionary/widgets/tea-cup` | `defineTeaCup()` |
| `<usa-pendulum-clock>` | `motionary/widgets/pendulum-clock` | `definePendulumClock()` |
| `<usa-aquarium>` | `motionary/widgets/aquarium` | `defineAquarium()` |
| `<usa-moon-phase>` | `motionary/widgets/moon-phase` | `defineMoonPhase()` |
| `<usa-pinwheel>` | `motionary/widgets/pinwheel` | `definePinwheel()` |
| `<usa-celebrate>` | `motionary/widgets/celebrate` | `defineCelebrate()` |
| `<usa-glass-button>` | `motionary/widgets/glass-button` | `defineGlassButton()` |
| `<usa-glass-action-button>` | `motionary/widgets/glass-action-button` | `defineGlassActionButton()` |
| `<usa-glass-sweep>` | `motionary/widgets/glass-sweep` | `defineGlassSweep()` |
| `<usa-glass-tabs>` | `motionary/widgets/glass-tabs` | `defineGlassTabs()` |
| `<usa-glass-badge>` | `motionary/widgets/glass-badge` | `defineGlassBadge()` |
| `<usa-glass-slide-confirm>` | `motionary/widgets/glass-slide-confirm` | `defineGlassSlideConfirm()` |
| `<usa-glass-card>` | `motionary/widgets/glass-card` | `defineGlassCard()` |
| `<usa-glass-slider>` | `motionary/widgets/glass-slider` | `defineGlassSlider()` |
| `<usa-glass-switch>` | `motionary/widgets/glass-switch` | `defineGlassSwitch()` |
| `<usa-glass-checkbox>` | `motionary/widgets/glass-checkbox` | `defineGlassCheckbox()` |
| `<usa-glass-select>` | `motionary/widgets/glass-select` | `defineGlassSelect()` |
| `<usa-glass-button-group>` | `motionary/widgets/glass-button-group` | `defineGlassButtonGroup()` |
| `<usa-glass-dropdown>` | `motionary/widgets/glass-dropdown` | `defineGlassDropdown()` |
| `<usa-glass-popover>` | `motionary/widgets/glass-popover` | `defineGlassPopover()` |
| `<usa-glass-menu>` | `motionary/widgets/glass-menu` | `defineGlassMenu()` |
| `<usa-glass-search>` | `motionary/widgets/glass-search` | `defineGlassSearch()` |
| `<usa-glass-input>` | `motionary/widgets/glass-input` | `defineGlassInput()` |
| `<usa-glass-dialog>` | `motionary/widgets/glass-dialog` | `defineGlassDialog()` |
| `<usa-glass-accordion>` | `motionary/widgets/glass-accordion` | `defineGlassAccordion()` |
| `<usa-glass-toaster>` | `motionary/widgets/glass-toaster` | `defineGlassToaster()` |
| `<usa-glass-date-reel>` | `motionary/widgets/glass-date-reel` | `defineGlassDateReel()` |
| `<usa-calculator>` | `motionary/widgets/calculator` | `defineCalculator()` |
| `<usa-ticket-dispenser>` | `motionary/widgets/ticket-dispenser` | `defineTicketDispenser()` |
| `<usa-scoreboard>` | `motionary/widgets/scoreboard` | `defineScoreboard()` |
| `<usa-stopwatch>` | `motionary/widgets/stopwatch` | `defineStopwatch()` |
| `<usa-elevator-panel>` | `motionary/widgets/elevator-panel` | `defineElevatorPanel()` |
| `<usa-vending-machine>` | `motionary/widgets/vending-machine` | `defineVendingMachine()` |
| `<usa-traffic-light>` | `motionary/widgets/traffic-light` | `defineTrafficLight()` |
| `<usa-thermostat>` | `motionary/widgets/thermostat` | `defineThermostat()` |
| `<usa-tic-tac-toe>` | `motionary/widgets/tic-tac-toe` | `defineTicTacToe()` |
| `<usa-peg-board>` | `motionary/widgets/peg-board` | `definePegBoard()` |
| `<usa-drum-pad>` | `motionary/widgets/drum-pad` | `defineDrumPad()` |
| `<usa-music-box>` | `motionary/widgets/music-box` | `defineMusicBox()` |
| `<usa-piano-keys>` | `motionary/widgets/piano-keys` | `definePianoKeys()` |
| `<usa-abacus>` | `motionary/widgets/abacus` | `defineAbacus()` |
| `<usa-combination-lock>` | `motionary/widgets/combination-lock` | `defineCombinationLock()` |
| `<usa-balance-scale>` | `motionary/widgets/balance-scale` | `defineBalanceScale()` |
| `<usa-gear-train>` | `motionary/widgets/gear-train` | `defineGearTrain()` |
| `<usa-dip-switch>` | `motionary/widgets/dip-switch` | `defineDipSwitch()` |
| `<usa-sliding-puzzle>` | `motionary/widgets/sliding-puzzle` | `defineSlidingPuzzle()` |
| `<usa-protractor>` | `motionary/widgets/protractor` | `defineProtractor()` |
| `<usa-zipper>` | `motionary/widgets/zipper` | `defineZipper()` |
| `<usa-bookshelf>` | `motionary/widgets/bookshelf` | `defineBookshelf()` |
| `<usa-chess-clock>` | `motionary/widgets/chess-clock` | `defineChessClock()` |
| `<usa-spirit-level>` | `motionary/widgets/spirit-level` | `defineSpiritLevel()` |
| `<usa-squircle>` | `motionary/widgets/squircle` | `defineSquircle()` |
| `<usa-gradient-editor>` | `motionary/widgets/gradient-editor` | `defineGradientEditor()` |
| `<usa-tone-curve>` | `motionary/widgets/tone-curve` | `defineToneCurve()` |
| `<usa-audio-mixer>` | `motionary/widgets/audio-mixer` | `defineAudioMixer()` |
| `<usa-contact-sheet>` | `motionary/widgets/contact-sheet` | `defineContactSheet()` |
| `<usa-storyboard>` | `motionary/widgets/storyboard` | `defineStoryboard()` |
| `<usa-magnetic-cluster>` | `motionary/widgets/magnetic-cluster` | `defineMagneticCluster()` |
| `<usa-pinch-stage>` | `motionary/widgets/pinch-stage` | `definePinchStage()` |
| `<usa-softbody-panel>` | `motionary/widgets/softbody-panel` | `defineSoftbodyPanel()` |
| `<usa-liquid-lens>` | `motionary/widgets/liquid-lens` | `defineLiquidLens()` |
| `<usa-iridescent-surface>` | `motionary/widgets/iridescent-surface` | `defineIridescentSurface()` |
| `<usa-product-stage>` | `motionary/widgets/product-stage` | `defineProductStage()` |
| `<usa-fluid-orb>` | `motionary/widgets/fluid-orb` | `defineFluidOrb()` |
| `<usa-ai-stream>` | `motionary/widgets/ai-stream` | `defineAiStream()` |
| `<usa-generation-queue>` | `motionary/widgets/generation-queue` | `defineGenerationQueue()` |
| `<usa-node-canvas>` | `motionary/widgets/node-canvas` | `defineNodeCanvas()` |
| `<usa-clip-trimmer>` | `motionary/widgets/clip-trimmer` | `defineClipTrimmer()` |
| `<usa-contextual-toolbar>` | `motionary/widgets/contextual-toolbar` | `defineContextualToolbar()` |
| `<usa-turntable>` | `motionary/widgets/turntable` | `defineTurntable()` |
| `<usa-rotary-dial>` | `motionary/widgets/rotary-dial` | `defineRotaryDial()` |
| `<usa-cassette-tape>` | `motionary/widgets/cassette-tape` | `defineCassetteTape()` |
| `<usa-polaroid-print>` | `motionary/widgets/polaroid-print` | `definePolaroidPrint()` |
| `<usa-radio-tuner>` | `motionary/widgets/radio-tuner` | `defineRadioTuner()` |
| `<usa-nixie-tube>` | `motionary/widgets/nixie-tube` | `defineNixieTube()` |
| `<usa-metronome>` | `motionary/widgets/metronome` | `defineMetronome()` |
| `<usa-label-maker>` | `motionary/widgets/label-maker` | `defineLabelMaker()` |
| `<usa-tape-measure>` | `motionary/widgets/tape-measure` | `defineTapeMeasure()` |
| `<usa-newton-cradle>` | `motionary/widgets/newton-cradle` | `defineNewtonCradle()` |
| `<usa-snow-globe>` | `motionary/widgets/snow-globe` | `defineSnowGlobe()` |
| `<usa-rubber-stamp>` | `motionary/widgets/rubber-stamp` | `defineRubberStamp()` |
| `<usa-hourglass>` | `motionary/widgets/hourglass` | `defineHourglass()` |
| `<usa-dice-roll>` | `motionary/widgets/dice-roll` | `defineDiceRoll()` |
| `<usa-fortune-cookie>` | `motionary/widgets/fortune-cookie` | `defineFortuneCookie()` |
| `<usa-sand-rake>` | `motionary/widgets/sand-rake` | `defineSandRake()` |
| `<usa-tear-pad>` | `motionary/widgets/tear-pad` | `defineTearPad()` |
| `<usa-talk-buddy>` | `motionary/widgets/talk-buddy` | `defineTalkBuddy()` |
| `<usa-peek-buddy>` | `motionary/widgets/peek-buddy` | `definePeekBuddy()` |
| `<usa-float-bubbles>` | `motionary/widgets/float-bubbles` | `defineFloatBubbles()` |
| `<usa-peel-card>` | `motionary/widgets/peel-card` | `definePeelCard()` |
| `<usa-tile-toss>` | `motionary/widgets/tile-toss` | `defineTileToss()` |
| `<usa-mochi-jump>` | `motionary/widgets/mochi-jump` | `defineMochiJump()` |
| `<usa-twin-title>` | `motionary/widgets/twin-title` | `defineTwinTitle()` |
| `<usa-follow-eyes>` | `motionary/widgets/follow-eyes` | `defineFollowEyes()` |
| `<usa-elastic-string>` | `motionary/widgets/elastic-string` | `defineElasticString()` |
| `<usa-merge-drops>` | `motionary/widgets/merge-drops` | `defineMergeDrops()` |
| `<usa-jelly-cube>` | `motionary/widgets/jelly-cube` | `defineJellyCube()` |
| `<usa-scrub-wave>` | `motionary/widgets/scrub-wave` | `defineScrubWave()` |
| `<usa-zoom-slider>` | `motionary/widgets/zoom-slider` | `defineZoomSlider()` |
| `<usa-paper-plane>` | `motionary/widgets/paper-plane` | `definePaperPlane()` |
| `<usa-bell-toggle>` | `motionary/widgets/bell-toggle` | `defineBellToggle()` |
| `<usa-tristate-check>` | `motionary/widgets/tristate-check` | `defineTristateCheck()` |
| `<usa-ink-switch>` | `motionary/widgets/ink-switch` | `defineInkSwitch()` |
| `<usa-bloom-toggle>` | `motionary/widgets/bloom-toggle` | `defineBloomToggle()` |
| `<usa-rocker-switch>` | `motionary/widgets/rocker-switch` | `defineRockerSwitch()` |
| `<usa-leaf-tabs>` | `motionary/widgets/leaf-tabs` | `defineLeafTabs()` |
| `<usa-tide-progress>` | `motionary/widgets/tide-progress` | `defineTideProgress()` |
| `<usa-pebble-rating>` | `motionary/widgets/pebble-rating` | `definePebbleRating()` |
| `<usa-domino-row>` | `motionary/widgets/domino-row` | `defineDominoRow()` |
| `<usa-flip-coin>` | `motionary/widgets/flip-coin` | `defineFlipCoin()` |
| `<usa-scatter-field>` | `motionary/widgets/scatter-field` | `defineScatterField()` |
| `<usa-ascii-print>` | `motionary/widgets/ascii-print` | `defineAsciiPrint()` |
| `<usa-dither-gradient>` | `motionary/widgets/dither-gradient` | `defineDitherGradient()` |
| `<usa-flashlight-tabs>` | `motionary/widgets/flashlight-tabs` | `defineFlashlightTabs()` |
| `<usa-edge-glow>` | `motionary/widgets/edge-glow` | `defineEdgeGlow()` |
| `<usa-contents-island>` | `motionary/widgets/contents-island` | `defineContentsIsland()` |
| `<usa-stretch-dots>` | `motionary/widgets/stretch-dots` | `defineStretchDots()` |
| `<usa-fling-ruler>` | `motionary/widgets/fling-ruler` | `defineFlingRuler()` |
| `<usa-fling-dial>` | `motionary/widgets/fling-dial` | `defineFlingDial()` |
| `<usa-spring-grid>` | `motionary/widgets/spring-grid` | `defineSpringGrid()` |
| `<usa-chat-head>` | `motionary/widgets/chat-head` | `defineChatHead()` |
| `<usa-fling-tabs>` | `motionary/widgets/fling-tabs` | `defineFlingTabs()` |
| `<usa-swing-sign>` | `motionary/widgets/swing-sign` | `defineSwingSign()` |
| `<usa-spring-pip>` | `motionary/widgets/spring-pip` | `defineSpringPip()` |
| `<usa-spring-island>` | `motionary/widgets/spring-island` | `defineSpringIsland()` |
| `<usa-spring-peek>` | `motionary/widgets/spring-peek` | `defineSpringPeek()` |
| `<usa-spring-scrollbar>` | `motionary/widgets/spring-scrollbar` | `defineSpringScrollbar()` |
| `<usa-slide-confirm>` | `motionary/widgets/slide-confirm` | `defineSlideConfirm()` |
| `<usa-spring-chain>` | `motionary/widgets/spring-chain` | `defineSpringChain()` |
| `<usa-fling-marquee>` | `motionary/widgets/fling-marquee` | `defineFlingMarquee()` |
| `<usa-spring-collapse>` | `motionary/widgets/spring-collapse` | `defineSpringCollapse()` |
| `<usa-read-more>` | `motionary/widgets/read-more` | `defineReadMore()` |
| `<usa-spring-sheet>` | `motionary/widgets/spring-sheet` | `defineSpringSheet()` |
| `<usa-spring-pager>` | `motionary/widgets/spring-pager` | `defineSpringPager()` |
| `<usa-elastic-scroll>` | `motionary/widgets/elastic-scroll` | `defineElasticScroll()` |
| `<usa-spring-stack>` | `motionary/widgets/spring-stack` | `defineSpringStack()` |
| `<usa-spring-like>` | `motionary/widgets/spring-like` | `defineSpringLike()` |
| `<usa-spring-rating>` | `motionary/widgets/spring-rating` | `defineSpringRating()` |
| `<usa-spring-copy>` | `motionary/widgets/spring-copy` | `defineSpringCopy()` |
| `<usa-spring-tags>` | `motionary/widgets/spring-tags` | `defineSpringTags()` |
| `<usa-spring-code>` | `motionary/widgets/spring-code` | `defineSpringCode()` |
| `<usa-spring-list>` | `motionary/widgets/spring-list` | `defineSpringList()` |
| `<usa-spring-swipe>` | `motionary/widgets/spring-swipe` | `defineSpringSwipe()` |
| `<usa-spring-toasts>` | `motionary/widgets/spring-toasts` | `defineSpringToasts()` |
| `<usa-spring-accordion>` | `motionary/widgets/spring-accordion` | `defineSpringAccordion()` |
| `<usa-spring-counter>` | `motionary/widgets/spring-counter` | `defineSpringCounter()` |
| `<usa-micro>` | `motionary/widgets/micro` | `defineMicro()` |
| `<usa-micro-switch>` | `motionary/widgets/micro-switch` | `defineMicroSwitch()` |
| `<usa-micro-checkbox>` | `motionary/widgets/micro-checkbox` | `defineMicroCheckbox()` |
| `<usa-micro-input>` | `motionary/widgets/micro-input` | `defineMicroInput()` |
| `<usa-micro-button>` | `motionary/widgets/micro-button` | `defineMicroButton()` |
| `<usa-micro-slider>` | `motionary/widgets/micro-slider` | `defineMicroSlider()` |
| `<usa-micro-segmented>` | `motionary/widgets/micro-segmented` | `defineMicroSegmented()` |
| `<usa-micro-stepper>` | `motionary/widgets/micro-stepper` | `defineMicroStepper()` |
| `<usa-radial-menu>` | `motionary/widgets/radial-menu` | `defineRadialMenu()` |
| `<usa-hover-card>` | `motionary/widgets/hover-card` | `defineHoverCard()` |
| `<usa-toggle-group>` | `motionary/widgets/toggle-group` | `defineToggleGroup()` |
| `<usa-time-picker>` | `motionary/widgets/time-picker` | `defineTimePicker()` |
| `<usa-color-swatches>` | `motionary/widgets/color-swatches` | `defineColorSwatches()` |
| `<usa-calendar-strip>` | `motionary/widgets/calendar-strip` | `defineCalendarStrip()` |
| `<usa-comparison-table>` | `motionary/widgets/comparison-table` | `defineComparisonTable()` |
| `<usa-radial-bars>` | `motionary/widgets/radial-bars` | `defineRadialBars()` |
| `<usa-bar-race>` | `motionary/widgets/bar-race` | `defineBarRace()` |
| `<usa-bullet-chart>` | `motionary/widgets/bullet-chart` | `defineBulletChart()` |
| `<usa-slope-chart>` | `motionary/widgets/slope-chart` | `defineSlopeChart()` |
| `<usa-dot-plot>` | `motionary/widgets/dot-plot` | `defineDotPlot()` |
| `<usa-icon>` | `motionary/widgets/icon` | `defineIcon()` |
| `<usa-icon-picker>` | `motionary/widgets/icon-picker` | `defineIconPicker()` |
| `<usa-tour>` | `motionary/widgets/tour` | `defineTour()` |
| `<usa-signature-pad>` | `motionary/widgets/signature-pad` | `defineSignaturePad()` |
| `<usa-wheel-picker>` | `motionary/widgets/wheel-picker` | `defineWheelPicker()` |
| `<usa-mention-input>` | `motionary/widgets/mention-input` | `defineMentionInput()` |
| `<usa-emoji-picker>` | `motionary/widgets/emoji-picker` | `defineEmojiPicker()` |
| `<usa-comment-thread>` | `motionary/widgets/comment-thread` | `defineCommentThread()` |
| `<usa-diff-viewer>` | `motionary/widgets/diff-viewer` | `defineDiffViewer()` |
| `<usa-line-chart>` | `motionary/widgets/line-chart` | `defineLineChart()` |
| `<usa-funnel-chart>` | `motionary/widgets/funnel-chart` | `defineFunnelChart()` |
| `<usa-treemap>` | `motionary/widgets/treemap` | `defineTreemap()` |
| `<usa-gantt>` | `motionary/widgets/gantt` | `defineGantt()` |
| `<usa-waffle-chart>` | `motionary/widgets/waffle-chart` | `defineWaffleChart()` |
| `<usa-split-flap>` | `motionary/widgets/split-flap` | `defineSplitFlap()` |
| `<usa-scratch-card>` | `motionary/widgets/scratch-card` | `defineScratchCard()` |
| `<usa-page-flip>` | `motionary/widgets/page-flip` | `definePageFlip()` |
| `<usa-circular-text>` | `motionary/widgets/circular-text` | `defineCircularText()` |
| `<usa-pixel-transition>` | `motionary/widgets/pixel-transition` | `definePixelTransition()` |
| `<usa-magnet-lines>` | `motionary/widgets/magnet-lines` | `defineMagnetLines()` |
| `<usa-text-pressure>` | `motionary/widgets/text-pressure` | `defineTextPressure()` |
| `<usa-shuffle-grid>` | `motionary/widgets/shuffle-grid` | `defineShuffleGrid()` |
| `<usa-progress-tabs>` | `motionary/widgets/progress-tabs` | `defineProgressTabs()` |
| `<usa-code-tabs>` | `motionary/widgets/code-tabs` | `defineCodeTabs()` |
| `<usa-helpful-vote>` | `motionary/widgets/helpful-vote` | `defineHelpfulVote()` |
| `<usa-share-button>` | `motionary/widgets/share-button` | `defineShareButton()` |
| `<usa-inline-edit>` | `motionary/widgets/inline-edit` | `defineInlineEdit()` |
| `<usa-tag-cloud>` | `motionary/widgets/tag-cloud` | `defineTagCloud()` |
| `<usa-heatmap>` | `motionary/widgets/heatmap` | `defineHeatmap()` |
| `<usa-donut-chart>` | `motionary/widgets/donut-chart` | `defineDonutChart()` |
| `<usa-sortable-list>` | `motionary/widgets/sortable-list` | `defineSortableList()` |
| `<usa-zoom-lens>` | `motionary/widgets/zoom-lens` | `defineZoomLens()` |
| `<usa-rating-bars>` | `motionary/widgets/rating-bars` | `defineRatingBars()` |
| `<usa-checklist>` | `motionary/widgets/checklist` | `defineChecklist()` |
| `<usa-meteors>` | `motionary/widgets/meteors` | `defineMeteors()` |
| `<usa-connect-beam>` | `motionary/widgets/connect-beam` | `defineConnectBeam()` |
| `<usa-retro-grid>` | `motionary/widgets/retro-grid` | `defineRetroGrid()` |
| `<usa-orbit-rings>` | `motionary/widgets/orbit-rings` | `defineOrbitRings()` |
| `<usa-letter-swap>` | `motionary/widgets/letter-swap` | `defineLetterSwap()` |
| `<usa-ripple-grid>` | `motionary/widgets/ripple-grid` | `defineRippleGrid()` |
| `<usa-search-bar>` | `motionary/widgets/search-bar` | `defineSearchBar()` |
| `<usa-subscribe>` | `motionary/widgets/subscribe` | `defineSubscribe()` |
| `<usa-download-button>` | `motionary/widgets/download-button` | `defineDownloadButton()` |
| `<usa-reveal-footer>` | `motionary/widgets/reveal-footer` | `defineRevealFooter()` |
| `<usa-shape-divider>` | `motionary/widgets/shape-divider` | `defineShapeDivider()` |
| `<usa-scroll-cue>` | `motionary/widgets/scroll-cue` | `defineScrollCue()` |
| `<usa-virtual-list>` | `motionary/widgets/virtual-list` | `defineVirtualList()` |
| `<usa-infinite-scroll>` | `motionary/widgets/infinite-scroll` | `defineInfiniteScroll()` |
| `<usa-context-menu>` | `motionary/widgets/context-menu` | `defineContextMenu()` |
| `<usa-split-pane>` | `motionary/widgets/split-pane` | `defineSplitPane()` |
| `<usa-desktop-windows>` | `motionary/widgets/desktop-windows` | `defineDesktopWindows()` |
| `<usa-stack-slider>` | `motionary/widgets/stack-slider` | `defineStackSlider()` |
| `<usa-morph-card>` | `motionary/widgets/morph-card` | `defineMorphCard()` |
| `<usa-scroll-zoom>` | `motionary/widgets/scroll-zoom` | `defineScrollZoom()` |
| `<usa-scroll-bg>` | `motionary/widgets/scroll-bg` | `defineScrollBg()` |
| `<usa-image-tunnel>` | `motionary/widgets/image-tunnel` | `defineImageTunnel()` |
| `<usa-orbit-gallery>` | `motionary/widgets/orbit-gallery` | `defineOrbitGallery()` |
| `<usa-clothesline>` | `motionary/widgets/clothesline` | `defineClothesline()` |
| `<usa-elastic-frame>` | `motionary/widgets/elastic-frame` | `defineElasticFrame()` |
| `<usa-border-beam>` | `motionary/widgets/border-beam` | `defineBorderBeam()` |
| `<usa-sidebar>` | `motionary/widgets/sidebar` | `defineSidebar()` |
| `<usa-scrollspy>` | `motionary/widgets/scrollspy` | `defineScrollspy()` |
| `<usa-pricing>` | `motionary/widgets/pricing` | `definePricing()` |
| `<usa-announcement-bar>` | `motionary/widgets/announcement-bar` | `defineAnnouncementBar()` |
| `<usa-sticky-cta>` | `motionary/widgets/sticky-cta` | `defineStickyCta()` |
| `<usa-bento>` | `motionary/widgets/bento` | `defineBento()` |
| `<usa-empty-state>` | `motionary/widgets/empty-state` | `defineEmptyState()` |
| `<usa-lightbox>` | `motionary/widgets/lightbox` | `defineLightbox()` |
| `<usa-data-table>` | `motionary/widgets/data-table` | `defineDataTable()` |
| `<usa-filter-chips>` | `motionary/widgets/filter-chips` | `defineFilterChips()` |
| `<usa-hotspots>` | `motionary/widgets/hotspots` | `defineHotspots()` |
| `<usa-fan-carousel>` | `motionary/widgets/fan-carousel` | `defineFanCarousel()` |
| `<usa-expand-cards>` | `motionary/widgets/expand-cards` | `defineExpandCards()` |
| `<usa-json-viewer>` | `motionary/widgets/json-viewer` | `defineJsonViewer()` |
| `<usa-scroll-velocity>` | `motionary/widgets/scroll-velocity` | `defineScrollVelocity()` |
| `<usa-horizontal-scroll>` | `motionary/widgets/horizontal-scroll` | `defineHorizontalScroll()` |
| `<usa-image-trail>` | `motionary/widgets/image-trail` | `defineImageTrail()` |
| `<usa-hover-reveal-list>` | `motionary/widgets/hover-reveal-list` | `defineHoverRevealList()` |
| `<usa-liquid-glass>` | `motionary/widgets/liquid-glass` | `defineLiquidGlass()` |
| `<usa-path-motion>` | `motionary/widgets/path-motion` | `definePathMotion()` |
| `<usa-cut-reveal>` | `motionary/widgets/cut-reveal` | `defineCutReveal()` |
| `<usa-eclipse-toggle>` | `motionary/widgets/eclipse-toggle` | `defineEclipseToggle()` |
| `<usa-hue-orbit>` | `motionary/widgets/hue-orbit` | `defineHueOrbit()` |
| `<usa-notch-slider>` | `motionary/widgets/notch-slider` | `defineNotchSlider()` |
| `<usa-bulge-volume>` | `motionary/widgets/bulge-volume` | `defineBulgeVolume()` |
| `<usa-copy-button>` | `motionary/widgets/copy-button` | `defineCopyButton()` |
| `<usa-tile-relay>` | `motionary/widgets/tile-relay` | `defineTileRelay()` |
| `<usa-squish-key>` | `motionary/widgets/squish-key` | `defineSquishKey()` |
| `<usa-squish-stepper>` | `motionary/widgets/squish-stepper` | `defineSquishStepper()` |
| `<usa-analog-stick>` | `motionary/widgets/analog-stick` | `defineAnalogStick()` |
| `<usa-transfer-button>` | `motionary/widgets/transfer-button` | `defineTransferButton()` |
| `<usa-six-dot-orbit>` | `motionary/widgets/six-dot-orbit` | `defineSixDotOrbit()` |
| `<usa-center-bars>` | `motionary/widgets/center-bars` | `defineCenterBars()` |
| `<usa-quarter-ring>` | `motionary/widgets/quarter-ring` | `defineQuarterRing()` |
| `<usa-triple-pulse>` | `motionary/widgets/triple-pulse` | `defineTriplePulse()` |
| `<usa-breath-orb>` | `motionary/widgets/breath-orb` | `defineBreathOrb()` |
| `<usa-three-dot-bounce>` | `motionary/widgets/three-dot-bounce` | `defineThreeDotBounce()` |
| `<usa-infinity-loop>` | `motionary/widgets/infinity-loop` | `defineInfinityLoop()` |
| `<usa-sweep-lines>` | `motionary/widgets/sweep-lines` | `defineSweepLines()` |
| `<usa-wifi-signal>` | `motionary/widgets/wifi-signal` | `defineWifiSignal()` |
| `<usa-text-reveal>` | `motionary/widgets/text-reveal` | `defineTextReveal()` |
| `<usa-jelly-button>` | `motionary/widgets/jelly-button` | `defineJellyButton()` |
| `<usa-bounce-button>` | `motionary/widgets/bounce-button` | `defineBounceButton()` |
| `<usa-tada-button>` | `motionary/widgets/tada-button` | `defineTadaButton()` |
| `<usa-groove-toggle>` | `motionary/widgets/groove-toggle` | `defineGrooveToggle()` |
| `<usa-cart-badge>` | `motionary/widgets/cart-badge` | `defineCartBadge()` |
| `<usa-chip-input>` | `motionary/widgets/chip-input` | `defineChipInput()` |
| `<usa-plan-picker>` | `motionary/widgets/plan-picker` | `definePlanPicker()` |
| `<usa-align-switch>` | `motionary/widgets/align-switch` | `defineAlignSwitch()` |
| `<usa-elastic-slider>` | `motionary/widgets/elastic-slider` | `defineElasticSlider()` |
| `<usa-code-shake>` | `motionary/widgets/code-shake` | `defineCodeShake()` |
| `<usa-strength-meter>` | `motionary/widgets/strength-meter` | `defineStrengthMeter()` |
| `<usa-step-track>` | `motionary/widgets/step-track` | `defineStepTrack()` |
| `<usa-elastic-accordion>` | `motionary/widgets/elastic-accordion` | `defineElasticAccordion()` |
| `<usa-squish-indicator>` | `motionary/widgets/squish-indicator` | `defineSquishIndicator()` |
| `<usa-lens-stack>` | `motionary/widgets/lens-stack` | `defineLensStack()` |
| `<usa-iris-diaphragm>` | `motionary/widgets/iris-diaphragm` | `defineIrisDiaphragm()` |
| `<usa-contour-relief>` | `motionary/widgets/contour-relief` | `defineContourRelief()` |
| `<usa-textarea>` | `motionary/widgets/textarea` | `defineTextarea()` |
| `<usa-search-field>` | `motionary/widgets/search-field` | `defineSearchField()` |
| `<usa-form-stepper>` | `motionary/widgets/form-stepper` | `defineFormStepper()` |
| `<usa-select>` | `motionary/widgets/select` | `defineSelect()` |
| `<usa-combobox>` | `motionary/widgets/combobox` | `defineCombobox()` |
| `<usa-multi-select>` | `motionary/widgets/multi-select` | `defineMultiSelect()` |
| `<usa-number-stepper>` | `motionary/widgets/number-stepper` | `defineNumberStepper()` |
| `<usa-password>` | `motionary/widgets/password` | `definePassword()` |
| `<usa-range-slider>` | `motionary/widgets/range-slider` | `defineRangeSlider()` |
| `<usa-consent>` | `motionary/widgets/consent` | `defineConsent()` |
| `<usa-cta-popup>` | `motionary/widgets/cta-popup` | `defineCtaPopup()` |
| `<usa-validation-summary>` | `motionary/widgets/validation-summary` | `defineValidationSummary()` |
| `<usa-gravity-well>` | `motionary/widgets/gravity-well` | `defineGravityWell()` |
| `<usa-liquid-metal>` | `motionary/widgets/liquid-metal` | `defineLiquidMetal()` |
| `<usa-reaction-field>` | `motionary/widgets/reaction-field` | `defineReactionField()` |
| `<usa-ink-flow>` | `motionary/widgets/ink-flow` | `defineInkFlow()` |
| `<usa-fluid-type>` | `motionary/widgets/fluid-type` | `defineFluidType()` |
| `<usa-magnetic-field>` | `motionary/widgets/magnetic-field` | `defineMagneticField()` |
| `<usa-elastic-mesh>` | `motionary/widgets/elastic-mesh` | `defineElasticMesh()` |
| `<usa-spring-lab>` | `motionary/widgets/spring-lab` | `defineSpringLab()` |
| `<usa-bezier-lab>` | `motionary/widgets/bezier-lab` | `defineBezierLab()` |
| `<usa-text-loupe>` | `motionary/widgets/text-loupe` | `defineTextLoupe()` |
| `<usa-revision-reveal>` | `motionary/widgets/revision-reveal` | `defineRevisionReveal()` |
| `<usa-hold-action>` | `motionary/widgets/hold-action` | `defineHoldAction()` |
| `<usa-scrub-number>` | `motionary/widgets/scrub-number` | `defineScrubNumber()` |
| `<usa-flight-status>` | `motionary/widgets/flight-status` | `defineFlightStatus()` |
| `<usa-transit-progress>` | `motionary/widgets/transit-progress` | `defineTransitProgress()` |
| `<usa-sun-timeline>` | `motionary/widgets/sun-timeline` | `defineSunTimeline()` |
| `<usa-delivery-tracker>` | `motionary/widgets/delivery-tracker` | `defineDeliveryTracker()` |
| `<usa-glucose-sparkline>` | `motionary/widgets/glucose-sparkline` | `defineGlucoseSparkline()` |
| `<usa-coffee-timer>` | `motionary/widgets/coffee-timer` | `defineCoffeeTimer()` |
| `<usa-vital-wave>` | `motionary/widgets/vital-wave` | `defineVitalWave()` |
| `<usa-orbit-pass>` | `motionary/widgets/orbit-pass` | `defineOrbitPass()` |
| `<usa-meter-countdown>` | `motionary/widgets/meter-countdown` | `defineMeterCountdown()` |
| `<usa-race-telemetry>` | `motionary/widgets/race-telemetry` | `defineRaceTelemetry()` |
| `<usa-workout-player>` | `motionary/widgets/workout-player` | `defineWorkoutPlayer()` |
| `<usa-status-pill>` | `motionary/widgets/status-pill` | `defineStatusPill()` |
| `<usa-ride-status>` | `motionary/widgets/ride-status` | `defineRideStatus()` |
| `<usa-route-sparkline>` | `motionary/widgets/route-sparkline` | `defineRouteSparkline()` |
| `<usa-activity-wall>` | `motionary/widgets/activity-wall` | `defineActivityWall()` |
| `<usa-luminous-switch>` | `motionary/widgets/luminous-switch` | `defineLuminousSwitch()` |
| `<usa-particle-icon>` | `motionary/widgets/particle-icon` | `defineParticleIcon()` |
| `<usa-particle-button>` | `motionary/widgets/particle-button` | `defineParticleButton()` |
| `<usa-halo-segmented>` | `motionary/widgets/halo-segmented` | `defineHaloSegmented()` |
| `<usa-halo-slider>` | `motionary/widgets/halo-slider` | `defineHaloSlider()` |
| `<usa-orbit-progress>` | `motionary/widgets/orbit-progress` | `defineOrbitProgress()` |
| `<usa-snap-carousel>` | `motionary/widgets/snap-carousel` | `defineSnapCarousel()` |
| `<usa-gl-model>` | `motionary/widgets/gl-model` | `defineGlModel()` |
| `<usa-dotlottie>` | `motionary/widgets/dotlottie` | `defineDotLottie()` |

## Effects (221)

| Effect | Import | Register | Pack |
|---|---|---|---|
| `fluid` | `motionary/effects/fluid` | `registerFluid()` | gpu |
| `smoke` | `motionary/effects/smoke` | `registerSmoke()` | gpu |
| `fire` | `motionary/effects/fire` | `registerFire()` | gpu |
| `ink` | `motionary/effects/ink` | `registerInk()` | gpu |
| `fireflies` | `motionary/effects/fireflies` | `registerFireflies()` | gpu |
| `sakura` | `motionary/effects/sakura` | `registerSakura()` | gpu |
| `leaves` | `motionary/effects/leaves` | `registerLeaves()` | gpu |
| `splash` | `motionary/effects/splash` | `registerSplash()` | gpu |
| `liquid-text` | `motionary/effects/liquid-text` | `registerLiquidText()` | text |
| `neon-write` | `motionary/effects/neon-write` | `registerNeonWrite()` | text |
| `particle-text` | `motionary/effects/particle-text` | `registerParticleText()` | text |
| `glitch-text` | `motionary/effects/glitch-text` | `registerGlitchText()` | text |
| `text-trail` | `motionary/effects/text-trail` | `registerTextTrail()` | text |
| `font-breathe` | `motionary/effects/font-breathe` | `registerFontBreathe()` | text |
| `flip-chars` | `motionary/effects/flip-chars` | `registerFlipChars()` | text |
| `light-follow` | `motionary/effects/light-follow` | `registerLightFollow()` | light |
| `refraction` | `motionary/effects/refraction` | `registerRefraction()` | light |
| `brushed-metal` | `motionary/effects/brushed-metal` | `registerBrushedMetal()` | light |
| `pearlescent` | `motionary/effects/pearlescent` | `registerPearlescent()` | light |
| `god-rays` | `motionary/effects/god-rays` | `registerGodRays()` | light |
| `pointer-shadow` | `motionary/effects/pointer-shadow` | `registerPointerShadow()` | light |
| `depth-stack` | `motionary/effects/depth-stack` | `registerDepthStack()` | depth |
| `product-spin` | `motionary/effects/product-spin` | `registerProductSpin()` | depth |
| `card-flip-3d` | `motionary/effects/card-flip-3d` | `registerCardFlip3d()` | depth |
| `origami` | `motionary/effects/origami` | `registerOrigami()` | depth |
| `orbit-camera` | `motionary/effects/orbit-camera` | `registerOrbitCamera()` | depth |
| `path-morph` | `motionary/effects/path-morph` | `registerPathMorph()` | morph |
| `blob-button` | `motionary/effects/blob-button` | `registerBlobButton()` | morph |
| `stroke-draw` | `motionary/effects/stroke-draw` | `registerStrokeDraw()` | morph |
| `noise-reveal` | `motionary/effects/noise-reveal` | `registerNoiseReveal()` | morph |
| `icon-swap` | `motionary/effects/icon-swap` | `registerIconSwap()` | morph |
| `ripple-dissolve` | `motionary/effects/ripple-dissolve` | `registerRippleDissolve()` | transitions |
| `shatter` | `motionary/effects/shatter` | `registerShatter()` | transitions |
| `mosaic-flip` | `motionary/effects/mosaic-flip` | `registerMosaicFlip()` | transitions |
| `liquid-wipe` | `motionary/effects/liquid-wipe` | `registerLiquidWipe()` | transitions |
| `page-curl` | `motionary/effects/page-curl` | `registerPageCurl()` | transitions |
| `camera-dolly` | `motionary/effects/camera-dolly` | `registerCameraDolly()` | transitions |
| `rain-glass` | `motionary/effects/rain-glass` | `registerRainGlass()` | weather |
| `snowfall` | `motionary/effects/snowfall` | `registerSnowfall()` | weather |
| `lightning` | `motionary/effects/lightning` | `registerLightning()` | weather |
| `fog` | `motionary/effects/fog` | `registerFog()` | weather |
| `aurora-veil` | `motionary/effects/aurora-veil` | `registerAuroraVeil()` | weather |
| `day-cycle` | `motionary/effects/day-cycle` | `registerDayCycle()` | weather |
| `soft-body` | `motionary/effects/soft-body` | `registerSoftBody()` | physics |
| `magnet` | `motionary/effects/magnet` | `registerMagnet()` | physics |
| `cloth` | `motionary/effects/cloth` | `registerCloth()` | physics |
| `rope` | `motionary/effects/rope` | `registerRope()` | physics |
| `pinball` | `motionary/effects/pinball` | `registerPinball()` | physics |
| `focus-draw` | `motionary/effects/focus-draw` | `registerFocusDraw()` | focus |
| `marching-ants` | `motionary/effects/marching-ants` | `registerMarchingAnts()` | focus |
| `success-check` | `motionary/effects/success-check` | `registerSuccessCheck()` | focus |
| `highlight-sweep` | `motionary/effects/highlight-sweep` | `registerHighlightSweep()` | focus |
| `waveform-scope` | `motionary/effects/waveform-scope` | `registerWaveformScope()` | music |
| `radial-spectrum` | `motionary/effects/radial-spectrum` | `registerRadialSpectrum()` | music |
| `spectrum-mirror` | `motionary/effects/spectrum-mirror` | `registerSpectrumMirror()` | music |
| `sound-particles` | `motionary/effects/sound-particles` | `registerSoundParticles()` | music |
| `beat-bounce` | `motionary/effects/beat-bounce` | `registerBeatBounce()` | music |
| `vinyl-spin` | `motionary/effects/vinyl-spin` | `registerVinylSpin()` | music |
| `bars-grow` | `motionary/effects/bars-grow` | `registerBarsGrow()` | chart |
| `line-draw` | `motionary/effects/line-draw` | `registerLineDraw()` | chart |
| `ring-sweep` | `motionary/effects/ring-sweep` | `registerRingSweep()` | chart |
| `sankey-flow` | `motionary/effects/sankey-flow` | `registerSankeyFlow()` | chart |
| `number-roll` | `motionary/effects/number-roll` | `registerNumberRoll()` | chart |
| `dots-pop` | `motionary/effects/dots-pop` | `registerDotsPop()` | chart |
| `fly-to-cart` | `motionary/effects/fly-to-cart` | `registerFlyToCart()` | shop |
| `price-flip` | `motionary/effects/price-flip` | `registerPriceFlip()` | shop |
| `stock-pulse` | `motionary/effects/stock-pulse` | `registerStockPulse()` | shop |
| `sale-shine` | `motionary/effects/sale-shine` | `registerSaleShine()` | shop |
| `badge-pop` | `motionary/effects/badge-pop` | `registerBadgePop()` | shop |
| `typing-dots` | `motionary/effects/typing-dots` | `registerTypingDots()` | social |
| `message-in` | `motionary/effects/message-in` | `registerMessageIn()` | social |
| `reaction-burst` | `motionary/effects/reaction-burst` | `registerReactionBurst()` | social |
| `read-receipt` | `motionary/effects/read-receipt` | `registerReadReceipt()` | social |
| `mention-glow` | `motionary/effects/mention-glow` | `registerMentionGlow()` | social |
| `achievement-unlock` | `motionary/effects/achievement-unlock` | `registerAchievementUnlock()` | game |
| `level-up` | `motionary/effects/level-up` | `registerLevelUp()` | game |
| `chest-open` | `motionary/effects/chest-open` | `registerChestOpen()` | game |
| `coin-burst` | `motionary/effects/coin-burst` | `registerCoinBurst()` | game |
| `xp-gain` | `motionary/effects/xp-gain` | `registerXpGain()` | game |
| `route-draw` | `motionary/effects/route-draw` | `registerRouteDraw()` | geo |
| `marker-pulse` | `motionary/effects/marker-pulse` | `registerMarkerPulse()` | geo |
| `pin-drop` | `motionary/effects/pin-drop` | `registerPinDrop()` | geo |
| `globe-spin` | `motionary/effects/globe-spin` | `registerGlobeSpin()` | geo |
| `field-shake` | `motionary/effects/field-shake` | `registerFieldShake()` | form |
| `field-success` | `motionary/effects/field-success` | `registerFieldSuccess()` | form |
| `label-float` | `motionary/effects/label-float` | `registerLabelFloat()` | form |
| `form-cascade` | `motionary/effects/form-cascade` | `registerFormCascade()` | form |
| `stream-text` | `motionary/effects/stream-text` | `registerStreamText()` | ai |
| `thinking-glow` | `motionary/effects/thinking-glow` | `registerThinkingGlow()` | ai |
| `voice-wave` | `motionary/effects/voice-wave` | `registerVoiceWave()` | ai |
| `gen-skeleton` | `motionary/effects/gen-skeleton` | `registerGenSkeleton()` | ai |
| `firework-burst` | `motionary/effects/firework-burst` | `registerFireworkBurst()` | festival |
| `lantern-rise` | `motionary/effects/lantern-rise` | `registerLanternRise()` | festival |
| `xmas-snow` | `motionary/effects/xmas-snow` | `registerXmasSnow()` | festival |
| `spooky-float` | `motionary/effects/spooky-float` | `registerSpookyFloat()` | festival |
| `pixelate-in` | `motionary/effects/pixelate-in` | `registerPixelateIn()` | retro |
| `crt-power` | `motionary/effects/crt-power` | `registerCrtPower()` | retro |
| `vhs-glitch` | `motionary/effects/vhs-glitch` | `registerVhsGlitch()` | retro |
| `y2k-shine` | `motionary/effects/y2k-shine` | `registerY2kShine()` | retro |
| `vine-grow` | `motionary/effects/vine-grow` | `registerVineGrow()` | organic |
| `bloom` | `motionary/effects/bloom` | `registerBloom()` | organic |
| `water-drop` | `motionary/effects/water-drop` | `registerWaterDrop()` | organic |
| `breathe` | `motionary/effects/breathe` | `registerBreathe()` | organic |
| `hud-frame` | `motionary/effects/hud-frame` | `registerHudFrame()` | cyber |
| `scanline-sweep` | `motionary/effects/scanline-sweep` | `registerScanlineSweep()` | cyber |
| `hologram` | `motionary/effects/hologram` | `registerHologram()` | cyber |
| `data-decode` | `motionary/effects/data-decode` | `registerDataDecode()` | cyber |
| `paper-unfold` | `motionary/effects/paper-unfold` | `registerPaperUnfold()` | paper |
| `pencil-sketch` | `motionary/effects/pencil-sketch` | `registerPencilSketch()` | paper |
| `watercolor` | `motionary/effects/watercolor` | `registerWatercolor()` | paper |
| `crumple` | `motionary/effects/crumple` | `registerCrumple()` | paper |
| `neon-ignite` | `motionary/effects/neon-ignite` | `registerNeonIgnite()` | surface |
| `neon-pulse` | `motionary/effects/neon-pulse` | `registerNeonPulse()` | surface |
| `glass-frost` | `motionary/effects/glass-frost` | `registerGlassFrost()` | surface |
| `neu-press` | `motionary/effects/neu-press` | `registerNeuPress()` | surface |
| `swipe-hint` | `motionary/effects/swipe-hint` | `registerSwipeHint()` | gesture3 |
| `pinch-hint` | `motionary/effects/pinch-hint` | `registerPinchHint()` | gesture3 |
| `tilt-wobble` | `motionary/effects/tilt-wobble` | `registerTiltWobble()` | gesture3 |
| `depth-in` | `motionary/effects/depth-in` | `registerDepthIn()` | gesture3 |
| `portal-open` | `motionary/effects/portal-open` | `registerPortalOpen()` | spatial |
| `orbit-in` | `motionary/effects/orbit-in` | `registerOrbitIn()` | spatial |
| `spatial-float` | `motionary/effects/spatial-float` | `registerSpatialFloat()` | spatial |
| `depth-pop` | `motionary/effects/depth-pop` | `registerDepthPop()` | spatial |
| `iris-reveal` | `motionary/effects/iris-reveal` | `registerIrisReveal()` | spatial |
| `shutter-catch` | `motionary/effects/shutter-catch` | `registerShutterCatch()` | spatial |
| `detent-tick` | `motionary/effects/detent-tick` | `registerDetentTick()` | spatial |
| `dolly-in` | `motionary/effects/dolly-in` | `registerDollyIn()` | cinema |
| `pan-reveal` | `motionary/effects/pan-reveal` | `registerPanReveal()` | cinema |
| `letterbox` | `motionary/effects/letterbox` | `registerLetterbox()` | cinema |
| `rack-focus` | `motionary/effects/rack-focus` | `registerRackFocus()` | cinema |
| `lottie-play` | `motionary/effects/lottie-play` | `registerLottiePlay()` | lottie |
| `icon-pop` | `motionary/effects/icon-pop` | `registerIconPop()` | lottie |
| `halftone-in` | `motionary/effects/halftone-in` | `registerHalftoneIn()` | genart |
| `mesh-drift` | `motionary/effects/mesh-drift` | `registerMeshDrift()` | genart |
| `kaleido` | `motionary/effects/kaleido` | `registerKaleido()` | genart |
| `grain-flicker` | `motionary/effects/grain-flicker` | `registerGrainFlicker()` | genart |
| `film-burn` | `motionary/effects/film-burn` | `registerFilmBurn()` | video |
| `jump-cut` | `motionary/effects/jump-cut` | `registerJumpCut()` | video |
| `safe-fade` | `motionary/effects/safe-fade` | `registerSafeFade()` | safe |
| `focus-glow` | `motionary/effects/focus-glow` | `registerFocusGlow()` | safe |
| `color-pulse` | `motionary/effects/color-pulse` | `registerColorPulse()` | safe |
| `underline-sweep` | `motionary/effects/underline-sweep` | `registerUnderlineSweep()` | safe |
| `idle-reveal` | `motionary/effects/idle-reveal` | `registerIdleReveal()` | perf3 |
| `gpu-lift` | `motionary/effects/gpu-lift` | `registerGpuLift()` | perf3 |
| `text-roll` | `motionary/effects/text-roll` | `registerTextRoll()` | hover |
| `image-swap` | `motionary/effects/image-swap` | `registerImageSwap()` | hover |
| `focus-reveal` | `motionary/effects/focus-reveal` | `registerFocusReveal()` | hover |
| `grid-warp` | `motionary/effects/grid-warp` | `registerGridWarp()` | hover |
| `googly-eyes` | `motionary/effects/googly-eyes` | `registerGooglyEyes()` | hover |
| `dust-vortex` | `motionary/effects/dust-vortex` | `registerDustVortex()` | matter |
| `mercury-morph` | `motionary/effects/mercury-morph` | `registerMercuryMorph()` | matter |
| `chemical-bloom` | `motionary/effects/chemical-bloom` | `registerChemicalBloom()` | matter |
| `magnetic-align` | `motionary/effects/magnetic-align` | `registerMagneticAlign()` | matter |
| `elastic-ripple` | `motionary/effects/elastic-ripple` | `registerElasticRipple()` | matter |
| `liquid-level` | `motionary/effects/liquid-level` | `registerLiquidLevel()` | matter |
| `check-orbit` | `motionary/effects/check-orbit` | `registerCheckOrbit()` | draw |
| `error-underline` | `motionary/effects/error-underline` | `registerErrorUnderline()` | draw |
| `focus-brackets` | `motionary/effects/focus-brackets` | `registerFocusBrackets()` | draw |
| `submit-trail` | `motionary/effects/submit-trail` | `registerSubmitTrail()` | draw |
| `marbling` | `motionary/effects/marbling` | `registerMarbling()` | field |
| `moire-field` | `motionary/effects/moire-field` | `registerMoireField()` | field |
| `caustics` | `motionary/effects/caustics` | `registerCaustics()` | field |
| `chromatic-split` | `motionary/effects/chromatic-split` | `registerChromaticSplit()` | field |
| `directional-hover` | `motionary/effects/directional-hover` | `registerDirectionalHover()` | field |
| `surface-dent` | `motionary/effects/surface-dent` | `registerSurfaceDent()` | field |
| `plasma` | `motionary/effects/plasma` | `registerPlasma()` | aura |
| `glitter-glint` | `motionary/effects/glitter-glint` | `registerGlitterGlint()` | aura |
| `stone-veins` | `motionary/effects/stone-veins` | `registerStoneVeins()` | aura |
| `ripple-pool` | `motionary/effects/ripple-pool` | `registerRipplePool()` | aura |
| `kinetic-dots` | `motionary/effects/kinetic-dots` | `registerKineticDots()` | aura |
| `sdf-morph` | `motionary/effects/sdf-morph` | `registerSdfMorph()` | aura |
| `light-leaks` | `motionary/effects/light-leaks` | `registerLightLeaks()` | aura |
| `ocean-swell` | `motionary/effects/ocean-swell` | `registerOceanSwell()` | aura |
| `grid-tunnel` | `motionary/effects/grid-tunnel` | `registerGridTunnel()` | aura |
| `silk-folds` | `motionary/effects/silk-folds` | `registerSilkFolds()` | aura |
| `woven-sheen` | `motionary/effects/woven-sheen` | `registerWovenSheen()` | aura |
| `hex-pulse` | `motionary/effects/hex-pulse` | `registerHexPulse()` | aura |
| `cloud-sky` | `motionary/effects/cloud-sky` | `registerCloudSky()` | aura |
| `nebula` | `motionary/effects/nebula` | `registerNebula()` | aura |
| `prism-bands` | `motionary/effects/prism-bands` | `registerPrismBands()` | aura |
| `terrain-flight` | `motionary/effects/terrain-flight` | `registerTerrainFlight()` | aura |
| `copy-stack` | `motionary/effects/copy-stack` | `registerCopyStack()` | actions |
| `paste-drop` | `motionary/effects/paste-drop` | `registerPasteDrop()` | actions |
| `cut-snip` | `motionary/effects/cut-snip` | `registerCutSnip()` | actions |
| `send-off` | `motionary/effects/send-off` | `registerSendOff()` | actions |
| `archive-box` | `motionary/effects/archive-box` | `registerArchiveBox()` | actions |
| `trash-drop` | `motionary/effects/trash-drop` | `registerTrashDrop()` | actions |
| `undo-rewind` | `motionary/effects/undo-rewind` | `registerUndoRewind()` | actions |
| `refresh-spin` | `motionary/effects/refresh-spin` | `registerRefreshSpin()` | actions |
| `download-dip` | `motionary/effects/download-dip` | `registerDownloadDip()` | actions |
| `bookmark-fold` | `motionary/effects/bookmark-fold` | `registerBookmarkFold()` | actions |
| `star-fill` | `motionary/effects/star-fill` | `registerStarFill()` | actions |
| `toggle-knob` | `motionary/effects/toggle-knob` | `registerToggleKnob()` | actions |
| `lock-shut` | `motionary/effects/lock-shut` | `registerLockShut()` | actions |
| `mute-wave` | `motionary/effects/mute-wave` | `registerMuteWave()` | actions |
| `expand-corners` | `motionary/effects/expand-corners` | `registerExpandCorners()` | actions |
| `sort-shuffle` | `motionary/effects/sort-shuffle` | `registerSortShuffle()` | actions |
| `filter-funnel` | `motionary/effects/filter-funnel` | `registerFilterFunnel()` | actions |
| `add-item` | `motionary/effects/add-item` | `registerAddItem()` | actions |
| `remove-strike` | `motionary/effects/remove-strike` | `registerRemoveStrike()` | actions |
| `share-fan` | `motionary/effects/share-fan` | `registerShareFan()` | actions |
| `bell-ring` | `motionary/effects/bell-ring` | `registerBellRing()` | actions |
| `search-sweep` | `motionary/effects/search-sweep` | `registerSearchSweep()` | actions |
| `timer-wedge` | `motionary/effects/timer-wedge` | `registerTimerWedge()` | actions |
| `buzz` | `motionary/effects/buzz` | `registerBuzz()` | actions |
| `blink` | `motionary/effects/blink` | `registerBlink()` | actions |
| `ticket-tear` | `motionary/effects/ticket-tear` | `registerTicketTear()` | actions |
| `stamp-press` | `motionary/effects/stamp-press` | `registerStampPress()` | actions |
| `edge-tilt` | `motionary/effects/edge-tilt` | `registerEdgeTilt()` | actions |
| `recoil` | `motionary/effects/recoil` | `registerRecoil()` | actions |
| `coin-toss` | `motionary/effects/coin-toss` | `registerCoinToss()` | actions |
| `nod` | `motionary/effects/nod` | `registerNod()` | actions |
| `drawer-pull` | `motionary/effects/drawer-pull` | `registerDrawerPull()` | actions |
| `pick-up` | `motionary/effects/pick-up` | `registerPickUp()` | actions |
| `grid-snap` | `motionary/effects/grid-snap` | `registerGridSnap()` | actions |
| `link-chain` | `motionary/effects/link-chain` | `registerLinkChain()` | actions |
| `wave-hand` | `motionary/effects/wave-hand` | `registerWaveHand()` | actions |
| `zip-close` | `motionary/effects/zip-close` | `registerZipClose()` | actions |
| `hold-fill` | `motionary/effects/hold-fill` | `registerHoldFill()` | actions |
| `swipe-dismiss` | `motionary/effects/swipe-dismiss` | `registerSwipeDismiss()` | actions |
| `pull-stretch` | `motionary/effects/pull-stretch` | `registerPullStretch()` | actions |
