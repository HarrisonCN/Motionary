'use strict';

var widgets_textarea = require('../widgets/textarea.cjs');
var widgets_searchField = require('../widgets/search-field.cjs');
var widgets_formStepper = require('../widgets/form-stepper.cjs');
var widgets_select = require('../widgets/select.cjs');
var widgets_combobox = require('../widgets/combobox.cjs');
var widgets_multiSelect = require('../widgets/multi-select.cjs');
var widgets_eclipseToggle = require('../widgets/eclipse-toggle.cjs');
var widgets_hueOrbit = require('../chunks/hue-orbit-BZXTvmDF.cjs');
var widgets_notchSlider = require('../widgets/notch-slider.cjs');
var widgets_bulgeVolume = require('../widgets/bulge-volume.cjs');
var widgets_copyButton = require('../widgets/copy-button.cjs');
var widgets_tileRelay = require('../chunks/tile-relay-DwsU066L.cjs');
var widgets_squishKey = require('../widgets/squish-key.cjs');
var widgets_sixDotOrbit = require('../widgets/six-dot-orbit.cjs');
var widgets_centerBars = require('../widgets/center-bars.cjs');
var widgets_quarterRing = require('../widgets/quarter-ring.cjs');
var widgets_triplePulse = require('../widgets/triple-pulse.cjs');
var widgets_breathOrb = require('../widgets/breath-orb.cjs');
var widgets_threeDotBounce = require('../widgets/three-dot-bounce.cjs');
var widgets_infinityLoop = require('../widgets/infinity-loop.cjs');
var widgets_sweepLines = require('../widgets/sweep-lines.cjs');
var widgets_wifiSignal = require('../widgets/wifi-signal.cjs');
var widgets_textReveal = require('../chunks/text-reveal-Drwbog4a.cjs');
var widgets_jellyButton = require('../widgets/jelly-button.cjs');
var widgets_bounceButton = require('../widgets/bounce-button.cjs');
var widgets_tadaButton = require('../widgets/tada-button.cjs');
var widgets_grooveToggle = require('../widgets/groove-toggle.cjs');
var widgets_cartBadge = require('../chunks/cart-badge-C3Vxboek.cjs');
var widgets_chipInput = require('../chunks/chip-input-Dbi65z2W.cjs');
var widgets_planPicker = require('../chunks/plan-picker-DfO3U_X3.cjs');
var widgets_alignSwitch = require('../chunks/align-switch-pFl3Yz1B.cjs');
var widgets_elasticSlider = require('../widgets/elastic-slider.cjs');
var widgets_codeShake = require('../chunks/code-shake-CmlUBFmp.cjs');
var widgets_strengthMeter = require('../chunks/strength-meter-CiiCFaLg.cjs');
var widgets_stepTrack = require('../widgets/step-track.cjs');
var widgets_elasticAccordion = require('../widgets/elastic-accordion.cjs');
var widgets_squishIndicator = require('../chunks/squish-indicator-YpVHP13z.cjs');
var widgets_sidebar = require('../widgets/sidebar.cjs');
var widgets_scrollspy = require('../widgets/scrollspy.cjs');
var widgets_pricing = require('../widgets/pricing.cjs');
var widgets_announcementBar = require('../widgets/announcement-bar.cjs');
var widgets_stickyCta = require('../widgets/sticky-cta.cjs');
var widgets_bento = require('../widgets/bento.cjs');
var widgets_emptyState = require('../chunks/empty-state-xx_Vl-Su.cjs');
var widgets_lightbox = require('../widgets/lightbox.cjs');
var widgets_dataTable = require('../chunks/data-table-BuxGmUxl.cjs');
var widgets_filterChips = require('../widgets/filter-chips.cjs');
var widgets_hotspots = require('../widgets/hotspots.cjs');
var widgets_fanCarousel = require('../chunks/fan-carousel-Bkguvknm.cjs');
var widgets_expandCards = require('../widgets/expand-cards.cjs');
var widgets_jsonViewer = require('../chunks/json-viewer-CfCOzcYY.cjs');
var widgets_scrollVelocity = require('../chunks/scroll-velocity-Bm49BM_Q.cjs');
var widgets_horizontalScroll = require('../chunks/horizontal-scroll-DO19PyBD.cjs');
var widgets_imageTrail = require('../widgets/image-trail.cjs');
var widgets_hoverRevealList = require('../widgets/hover-reveal-list.cjs');
var widgets_liquidGlass = require('../widgets/liquid-glass.cjs');
var widgets_pathMotion = require('../chunks/path-motion-CADRoVM1.cjs');
var widgets_cutReveal = require('../chunks/cut-reveal-mt1Z25bE.cjs');
var widgets_searchBar = require('../chunks/search-bar-Dz4Mm3ac.cjs');
var widgets_subscribe = require('../chunks/subscribe-Dld_RdWa.cjs');
var widgets_downloadButton = require('../chunks/download-button-OmsvAX5E.cjs');
var widgets_revealFooter = require('../chunks/reveal-footer-CQzB-bEF.cjs');
var widgets_shapeDivider = require('../chunks/shape-divider-DCyAeCfM.cjs');
var widgets_scrollCue = require('../chunks/scroll-cue-CHgK9FzN.cjs');
var widgets_virtualList = require('../chunks/virtual-list-BWJpnmPp.cjs');
var widgets_infiniteScroll = require('../widgets/infinite-scroll.cjs');
var widgets_contextMenu = require('../chunks/context-menu-D7V65HoA.cjs');
var widgets_splitPane = require('../chunks/split-pane-Zc5uED9p.cjs');
var widgets_desktopWindows = require('../chunks/desktop-windows-Cw8LpC6k.cjs');
var widgets_stackSlider = require('../chunks/stack-slider-DQJQh8V8.cjs');
var widgets_morphCard = require('../chunks/morph-card-B3jitXSo.cjs');
var widgets_scrollZoom = require('../chunks/scroll-zoom-BLHvyfPc.cjs');
var widgets_scrollBg = require('../chunks/scroll-bg-DYxlJZJP.cjs');
var widgets_imageTunnel = require('../chunks/image-tunnel-CCTJJWmU.cjs');
var widgets_orbitGallery = require('../chunks/orbit-gallery-Bs45XEbE.cjs');
var widgets_clothesline = require('../chunks/clothesline-BNKwxyu1.cjs');
var widgets_elasticFrame = require('../chunks/elastic-frame-BMsoehDa.cjs');
var widgets_borderBeam = require('../widgets/border-beam.cjs');
var widgets_progressTabs = require('../widgets/progress-tabs.cjs');
var widgets_codeTabs = require('../widgets/code-tabs.cjs');
var widgets_helpfulVote = require('../widgets/helpful-vote.cjs');
var widgets_shareButton = require('../chunks/share-button-B_XiIJU2.cjs');
var widgets_inlineEdit = require('../widgets/inline-edit.cjs');
var widgets_tagCloud = require('../chunks/tag-cloud-DOzHJF5g.cjs');
var widgets_heatmap = require('../chunks/heatmap-CgmZdlNt.cjs');
var widgets_donutChart = require('../chunks/donut-chart-Cw_sLg5F.cjs');
var widgets_sortableList = require('../chunks/sortable-list-BjY8GjwS.cjs');
var widgets_zoomLens = require('../chunks/zoom-lens-BGR_M3xS.cjs');
var widgets_ratingBars = require('../chunks/rating-bars-CIFf6H3E.cjs');
var widgets_checklist = require('../chunks/checklist-DiQjZlzn.cjs');
var widgets_meteors = require('../chunks/meteors-_SZe1vD2.cjs');
var widgets_connectBeam = require('../chunks/connect-beam-CVaOuWVY.cjs');
var widgets_retroGrid = require('../widgets/retro-grid.cjs');
var widgets_orbitRings = require('../chunks/orbit-rings-Cx7ChlEr.cjs');
var widgets_letterSwap = require('../widgets/letter-swap.cjs');
var widgets_rippleGrid = require('../chunks/ripple-grid-Ci-NsXaE.cjs');
var widgets_tour = require('../widgets/tour.cjs');
var widgets_signaturePad = require('../widgets/signature-pad.cjs');
var widgets_wheelPicker = require('../widgets/wheel-picker.cjs');
var widgets_mentionInput = require('../widgets/mention-input.cjs');
var widgets_emojiPicker = require('../chunks/emoji-picker-CbKRJvfI.cjs');
var widgets_commentThread = require('../chunks/comment-thread-MW9GLlqk.cjs');
var widgets_diffViewer = require('../widgets/diff-viewer.cjs');
var widgets_lineChart = require('../chunks/line-chart-DKDJtiKR.cjs');
var widgets_funnelChart = require('../widgets/funnel-chart.cjs');
var widgets_treemap = require('../widgets/treemap.cjs');
var widgets_gantt = require('../widgets/gantt.cjs');
var widgets_waffleChart = require('../widgets/waffle-chart.cjs');
var widgets_splitFlap = require('../widgets/split-flap.cjs');
var widgets_scratchCard = require('../chunks/scratch-card-Ch9DOlrI.cjs');
var widgets_pageFlip = require('../chunks/page-flip-DKItifRV.cjs');
var widgets_circularText = require('../chunks/circular-text-BXBdUXpy.cjs');
var widgets_pixelTransition = require('../widgets/pixel-transition.cjs');
var widgets_magnetLines = require('../widgets/magnet-lines.cjs');
var widgets_textPressure = require('../widgets/text-pressure.cjs');
var widgets_shuffleGrid = require('../widgets/shuffle-grid.cjs');
var widgets_icon = require('../chunks/icon-C5cxnpzA.cjs');
var widgets_iconPicker = require('../chunks/icon-picker-CxvPcmNq.cjs');
var widgets_radialMenu = require('../widgets/radial-menu.cjs');
var widgets_hoverCard = require('../widgets/hover-card.cjs');
var widgets_toggleGroup = require('../widgets/toggle-group.cjs');
var widgets_timePicker = require('../widgets/time-picker.cjs');
var widgets_colorSwatches = require('../widgets/color-swatches.cjs');
var widgets_calendarStrip = require('../widgets/calendar-strip.cjs');
var widgets_comparisonTable = require('../widgets/comparison-table.cjs');
var widgets_radialBars = require('../widgets/radial-bars.cjs');
var widgets_barRace = require('../widgets/bar-race.cjs');
var widgets_bulletChart = require('../widgets/bullet-chart.cjs');
var widgets_slopeChart = require('../widgets/slope-chart.cjs');
var widgets_dotPlot = require('../widgets/dot-plot.cjs');
var widgets_micro = require('../widgets/micro.cjs');
var widgets_microSwitch = require('../widgets/micro-switch.cjs');
var widgets_microCheckbox = require('../widgets/micro-checkbox.cjs');
var widgets_microInput = require('../widgets/micro-input.cjs');
var widgets_microButton = require('../widgets/micro-button.cjs');
var widgets_microSlider = require('../widgets/micro-slider.cjs');
var widgets_microSegmented = require('../widgets/micro-segmented.cjs');
var widgets_microStepper = require('../widgets/micro-stepper.cjs');
var widgets_springLike = require('../widgets/spring-like.cjs');
var widgets_springRating = require('../widgets/spring-rating.cjs');
var widgets_springCopy = require('../widgets/spring-copy.cjs');
var widgets_springTags = require('../widgets/spring-tags.cjs');
var widgets_springCode = require('../widgets/spring-code.cjs');
var widgets_springList = require('../widgets/spring-list.cjs');
var widgets_springSwipe = require('../widgets/spring-swipe.cjs');
var widgets_springToasts = require('../widgets/spring-toasts.cjs');
var widgets_springAccordion = require('../widgets/spring-accordion.cjs');
var widgets_springCounter = require('../widgets/spring-counter.cjs');
var widgets_springCollapse = require('../widgets/spring-collapse.cjs');
var widgets_readMore = require('../widgets/read-more.cjs');
var widgets_springSheet = require('../widgets/spring-sheet.cjs');
var widgets_springPager = require('../widgets/spring-pager.cjs');
var widgets_elasticScroll = require('../widgets/elastic-scroll.cjs');
var widgets_springStack = require('../widgets/spring-stack.cjs');
var widgets_springPip = require('../widgets/spring-pip.cjs');
var widgets_springIsland = require('../widgets/spring-island.cjs');
var widgets_springPeek = require('../widgets/spring-peek.cjs');
var widgets_springScrollbar = require('../widgets/spring-scrollbar.cjs');
var widgets_slideConfirm = require('../widgets/slide-confirm.cjs');
var widgets_springChain = require('../widgets/spring-chain.cjs');
var widgets_flingMarquee = require('../widgets/fling-marquee.cjs');
var widgets_flingRuler = require('../widgets/fling-ruler.cjs');
var widgets_flingDial = require('../widgets/fling-dial.cjs');
var widgets_springGrid = require('../widgets/spring-grid.cjs');
var widgets_chatHead = require('../widgets/chat-head.cjs');
var widgets_flingTabs = require('../widgets/fling-tabs.cjs');
var widgets_swingSign = require('../widgets/swing-sign.cjs');
var widgets_asciiPrint = require('../widgets/ascii-print.cjs');
var widgets_ditherGradient = require('../widgets/dither-gradient.cjs');
var widgets_flashlightTabs = require('../widgets/flashlight-tabs.cjs');
var widgets_edgeGlow = require('../widgets/edge-glow.cjs');
var widgets_contentsIsland = require('../widgets/contents-island.cjs');
var widgets_stretchDots = require('../widgets/stretch-dots.cjs');
var widgets_inkSwitch = require('../widgets/ink-switch.cjs');
var widgets_bloomToggle = require('../widgets/bloom-toggle.cjs');
var widgets_rockerSwitch = require('../widgets/rocker-switch.cjs');
var widgets_leafTabs = require('../widgets/leaf-tabs.cjs');
var widgets_tideProgress = require('../widgets/tide-progress.cjs');
var widgets_pebbleRating = require('../widgets/pebble-rating.cjs');
var widgets_dominoRow = require('../widgets/domino-row.cjs');
var widgets_flipCoin = require('../widgets/flip-coin.cjs');
var widgets_elasticString = require('../widgets/elastic-string.cjs');
var widgets_mergeDrops = require('../widgets/merge-drops.cjs');
var widgets_jellyCube = require('../widgets/jelly-cube.cjs');
var widgets_scrubWave = require('../widgets/scrub-wave.cjs');
var widgets_zoomSlider = require('../widgets/zoom-slider.cjs');
var widgets_paperPlane = require('../widgets/paper-plane.cjs');
var widgets_bellToggle = require('../widgets/bell-toggle.cjs');
var widgets_tristateCheck = require('../widgets/tristate-check.cjs');
var widgets_talkBuddy = require('../widgets/talk-buddy.cjs');
var widgets_peekBuddy = require('../widgets/peek-buddy.cjs');
var widgets_floatBubbles = require('../widgets/float-bubbles.cjs');
var widgets_peelCard = require('../widgets/peel-card.cjs');
var widgets_tileToss = require('../widgets/tile-toss.cjs');
var widgets_mochiJump = require('../widgets/mochi-jump.cjs');
var widgets_twinTitle = require('../widgets/twin-title.cjs');
var widgets_followEyes = require('../widgets/follow-eyes.cjs');
var widgets_newtonCradle = require('../widgets/newton-cradle.cjs');
var widgets_snowGlobe = require('../widgets/snow-globe.cjs');
var widgets_rubberStamp = require('../widgets/rubber-stamp.cjs');
var widgets_hourglass = require('../widgets/hourglass.cjs');
var widgets_diceRoll = require('../widgets/dice-roll.cjs');
var widgets_fortuneCookie = require('../widgets/fortune-cookie.cjs');
var widgets_sandRake = require('../widgets/sand-rake.cjs');
var widgets_tearPad = require('../widgets/tear-pad.cjs');
var widgets_rotaryDial = require('../widgets/rotary-dial.cjs');
var widgets_cassetteTape = require('../widgets/cassette-tape.cjs');
var widgets_polaroidPrint = require('../widgets/polaroid-print.cjs');
var widgets_radioTuner = require('../widgets/radio-tuner.cjs');
var widgets_nixieTube = require('../widgets/nixie-tube.cjs');
var widgets_metronome = require('../widgets/metronome.cjs');
var widgets_labelMaker = require('../widgets/label-maker.cjs');
var widgets_tapeMeasure = require('../widgets/tape-measure.cjs');
var widgets_magneticCluster = require('../widgets/magnetic-cluster.cjs');
var widgets_pinchStage = require('../widgets/pinch-stage.cjs');
var widgets_softbodyPanel = require('../widgets/softbody-panel.cjs');
var widgets_liquidLens = require('../widgets/liquid-lens.cjs');
var widgets_iridescentSurface = require('../widgets/iridescent-surface.cjs');
var widgets_productStage = require('../widgets/product-stage.cjs');
var widgets_fluidOrb = require('../widgets/fluid-orb.cjs');
var widgets_aiStream = require('../widgets/ai-stream.cjs');
var widgets_generationQueue = require('../widgets/generation-queue.cjs');
var widgets_nodeCanvas = require('../widgets/node-canvas.cjs');
var widgets_clipTrimmer = require('../widgets/clip-trimmer.cjs');
var widgets_contextualToolbar = require('../widgets/contextual-toolbar.cjs');
var widgets_turntable = require('../widgets/turntable.cjs');
var widgets_squircle = require('../widgets/squircle.cjs');
var widgets_pianoKeys = require('../widgets/piano-keys.cjs');
var widgets_abacus = require('../widgets/abacus.cjs');
var widgets_combinationLock = require('../widgets/combination-lock.cjs');
var widgets_balanceScale = require('../widgets/balance-scale.cjs');
var widgets_gearTrain = require('../widgets/gear-train.cjs');
var widgets_dipSwitch = require('../widgets/dip-switch.cjs');
var widgets_slidingPuzzle = require('../widgets/sliding-puzzle.cjs');
var widgets_protractor = require('../widgets/protractor.cjs');
var widgets_zipper = require('../widgets/zipper.cjs');
var widgets_bookshelf = require('../widgets/bookshelf.cjs');
var widgets_chessClock = require('../widgets/chess-clock.cjs');
var widgets_spiritLevel = require('../widgets/spirit-level.cjs');
var widgets_calculator = require('../widgets/calculator.cjs');
var widgets_ticketDispenser = require('../widgets/ticket-dispenser.cjs');
var widgets_scoreboard = require('../widgets/scoreboard.cjs');
var widgets_stopwatch = require('../widgets/stopwatch.cjs');
var widgets_elevatorPanel = require('../widgets/elevator-panel.cjs');
var widgets_vendingMachine = require('../widgets/vending-machine.cjs');
var widgets_trafficLight = require('../widgets/traffic-light.cjs');
var widgets_thermostat = require('../widgets/thermostat.cjs');
var widgets_ticTacToe = require('../widgets/tic-tac-toe.cjs');
var widgets_pegBoard = require('../widgets/peg-board.cjs');
var widgets_drumPad = require('../widgets/drum-pad.cjs');
var widgets_musicBox = require('../widgets/music-box.cjs');
var widgets_celebrate = require('../chunks/celebrate-Cm_0ndPv.cjs');
var widgets_candle = require('../widgets/candle.cjs');
var widgets_lavaLamp = require('../widgets/lava-lamp.cjs');
var widgets_breathGuide = require('../widgets/breath-guide.cjs');
var widgets_heartMonitor = require('../widgets/heart-monitor.cjs');
var widgets_houseplant = require('../widgets/houseplant.cjs');
var widgets_windChime = require('../widgets/wind-chime.cjs');
var widgets_lighthouse = require('../widgets/lighthouse.cjs');
var widgets_teaCup = require('../widgets/tea-cup.cjs');
var widgets_pendulumClock = require('../widgets/pendulum-clock.cjs');
var widgets_aquarium = require('../widgets/aquarium.cjs');
var widgets_moonPhase = require('../widgets/moon-phase.cjs');
var widgets_pinwheel = require('../widgets/pinwheel.cjs');
var widgets_postageScale = require('../widgets/postage-scale.cjs');
var widgets_waxSeal = require('../widgets/wax-seal.cjs');
var widgets_postmark = require('../widgets/postmark.cjs');
var widgets_pigeonholes = require('../widgets/pigeonholes.cjs');
var widgets_poBox = require('../widgets/po-box.cjs');
var widgets_stampSheet = require('../widgets/stamp-sheet.cjs');
var widgets_frankingMeter = require('../widgets/franking-meter.cjs');
var widgets_pneumaticTube = require('../widgets/pneumatic-tube.cjs');
var widgets_parcelTwine = require('../widgets/parcel-twine.cjs');
var widgets_letterOpener = require('../widgets/letter-opener.cjs');
var widgets_mailBag = require('../widgets/mail-bag.cjs');
var widgets_mailSlot = require('../widgets/mail-slot.cjs');
var widgets_enlargerTimer = require('../widgets/enlarger-timer.cjs');
var widgets_safelight = require('../widgets/safelight.cjs');
var widgets_processTrays = require('../widgets/process-trays.cjs');
var widgets_filmAdvance = require('../widgets/film-advance.cjs');
var widgets_stepWedge = require('../widgets/step-wedge.cjs');
var widgets_negativeCarrier = require('../widgets/negative-carrier.cjs');
var widgets_testStrip = require('../widgets/test-strip.cjs');
var widgets_lensAperture = require('../widgets/lens-aperture.cjs');
var widgets_chemThermometer = require('../widgets/chem-thermometer.cjs');
var widgets_enlargingEasel = require('../widgets/enlarging-easel.cjs');
var widgets_paperTrimmer = require('../widgets/paper-trimmer.cjs');
var widgets_paperSafe = require('../widgets/paper-safe.cjs');
var widgets_sewingMachine = require('../widgets/sewing-machine.cjs');
var widgets_threadTension = require('../widgets/thread-tension.cjs');
var widgets_steamIron = require('../widgets/steam-iron.cjs');
var widgets_bobbinWinder = require('../widgets/bobbin-winder.cjs');
var widgets_seamGauge = require('../widgets/seam-gauge.cjs');
var widgets_sizeChart = require('../widgets/size-chart.cjs');
var widgets_fabricBolt = require('../widgets/fabric-bolt.cjs');
var widgets_embroideryHoop = require('../widgets/embroidery-hoop.cjs');
var widgets_knittingCounter = require('../widgets/knitting-counter.cjs');
var widgets_buttonGauge = require('../widgets/button-gauge.cjs');
var widgets_watchCrown = require('../widgets/watch-crown.cjs');
var widgets_vernierCaliper = require('../widgets/vernier-caliper.cjs');
var widgets_draftingCompass = require('../widgets/drafting-compass.cjs');
var widgets_slideRule = require('../widgets/slide-rule.cjs');
var widgets_grainline = require('../widgets/grainline.cjs');
var widgets_buttonSewing = require('../widgets/button-sewing.cjs');
var widgets_compass = require('../widgets/compass.cjs');
var widgets_barometer = require('../widgets/barometer.cjs');
var widgets_rainGauge = require('../widgets/rain-gauge.cjs');
var widgets_anemometer = require('../widgets/anemometer.cjs');
var widgets_sundial = require('../widgets/sundial.cjs');
var widgets_campfire = require('../widgets/campfire.cjs');
var widgets_starFinder = require('../widgets/star-finder.cjs');
var widgets_trailMap = require('../widgets/trail-map.cjs');
var widgets_lantern = require('../widgets/lantern.cjs');
var widgets_kite = require('../widgets/kite.cjs');
var widgets_binoculars = require('../widgets/binoculars.cjs');
var widgets_fireflyJar = require('../widgets/firefly-jar.cjs');
var widgets_glassFolder = require('../widgets/glass-folder.cjs');
var widgets_sandPlayer = require('../widgets/sand-player.cjs');
var widgets_frostCard = require('../widgets/frost-card.cjs');
var widgets_studioRail = require('../widgets/studio-rail.cjs');
var widgets_flutedGlass = require('../widgets/fluted-glass.cjs');
var widgets_particleOrb = require('../widgets/particle-orb.cjs');
var widgets_dropControl = require('../widgets/drop-control.cjs');
var widgets_cableConnect = require('../chunks/cable-connect-ycXmP151.cjs');
var widgets_warmMoment = require('../chunks/warm-moment-jmGvS2Ip.cjs');
var widgets_fluffMascot = require('../chunks/fluff-mascot-C_jgfXmM.cjs');
var widgets_jellySwitch = require('../widgets/jelly-switch.cjs');
var widgets_tickGauge = require('../widgets/tick-gauge.cjs');
var widgets_peelButton = require('../widgets/peel-button.cjs');
var widgets_refractBar = require('../chunks/refract-bar-CF0MTvv6.cjs');
var widgets_glanceCard = require('../chunks/glance-card-BAKl9FvM.cjs');
var widgets_flowEdge = require('../widgets/flow-edge.cjs');
var widgets_ribbonPlayer = require('../chunks/ribbon-player-ZKG5040a.cjs');
var widgets_downloadGlow = require('../chunks/download-glow-7YSw0s2u.cjs');
var widgets_bunnyState = require('../chunks/bunny-state-CJEFVPlI.cjs');
var widgets_pawRefresh = require('../widgets/paw-refresh.cjs');
var widgets_glassButton = require('../widgets/glass-button.cjs');
var widgets_glassActionButton = require('../widgets/glass-action-button.cjs');
var widgets_glassSweep = require('../widgets/glass-sweep.cjs');
var widgets_glassTabs = require('../widgets/glass-tabs.cjs');
var widgets_glassBadge = require('../chunks/glass-badge-CN340X3Z.cjs');
var widgets_glassSlideConfirm = require('../widgets/glass-slide-confirm.cjs');
var widgets_glassCard = require('../widgets/glass-card.cjs');
var widgets_glassSlider = require('../chunks/glass-slider-9N1QftCZ.cjs');
var widgets_glassSwitch = require('../chunks/glass-switch-DrCaQSVr.cjs');
var widgets_glassCheckbox = require('../chunks/glass-checkbox-pHpUWbGx.cjs');
var widgets_glassSelect = require('../chunks/glass-select-DIitWIVj.cjs');
var widgets_glassButtonGroup = require('../chunks/glass-button-group-CWzehwzV.cjs');
var widgets_glassDropdown = require('../widgets/glass-dropdown.cjs');
var widgets_glassPopover = require('../chunks/glass-popover-Xi69YJwy.cjs');
var widgets_glassMenu = require('../chunks/glass-menu-Dyokys8w.cjs');
var widgets_glassSearch = require('../chunks/glass-search-G8c3HIE3.cjs');
var widgets_glassInput = require('../widgets/glass-input.cjs');
var widgets_glassDialog = require('../chunks/glass-dialog-Crq5H_IS.cjs');
var widgets_glassAccordion = require('../widgets/glass-accordion.cjs');
var widgets_glassToaster = require('../chunks/glass-toaster-DQDZVjXG.cjs');
var widgets_glassDateReel = require('../widgets/glass-date-reel.cjs');
var widgets_lineLoop = require('../widgets/line-loop.cjs');
var widgets_lightLoader = require('../chunks/light-loader-MnVnVLDC.cjs');
var widgets_pixelStatus = require('../chunks/pixel-status-LS9cUAY4.cjs');
var widgets_agentRun = require('../widgets/agent-run.cjs');
var widgets_dotMatrixGen = require('../widgets/dot-matrix-gen.cjs');
var widgets_agentDesk = require('../chunks/agent-desk-Du2jo2DK.cjs');
var widgets_momentGrid = require('../chunks/moment-tile-CFRStp5N.cjs');
var widgets_lightStudy = require('../chunks/light-study-Cu5zIJSX.cjs');
var widgets_gradientEditor = require('../widgets/gradient-editor.cjs');
var widgets_toneCurve = require('../widgets/tone-curve.cjs');
var widgets_audioMixer = require('../widgets/audio-mixer.cjs');
var widgets_contactSheet = require('../widgets/contact-sheet.cjs');
var widgets_storyboard = require('../widgets/storyboard.cjs');
var widgets_scatterField = require('../chunks/scatter-field-CpdE2U-k.cjs');
var widgets_squishStepper = require('../widgets/squish-stepper.cjs');
var widgets_analogStick = require('../chunks/analog-stick-A258kDBV.cjs');
var widgets_transferButton = require('../widgets/transfer-button.cjs');
var widgets_lensStack = require('../widgets/lens-stack.cjs');
var widgets_irisDiaphragm = require('../widgets/iris-diaphragm.cjs');
var widgets_contourRelief = require('../widgets/contour-relief.cjs');
var widgets_numberStepper = require('../widgets/number-stepper.cjs');
var widgets_password = require('../widgets/password.cjs');
var widgets_rangeSlider = require('../widgets/range-slider.cjs');
var widgets_consent = require('../widgets/consent.cjs');
var widgets_ctaPopup = require('../widgets/cta-popup.cjs');
var widgets_validationSummary = require('../widgets/validation-summary.cjs');
var widgets_carousel = require('../chunks/carousel-9bvdvpsE.cjs');
var widgets_tabBar = require('../chunks/tab-bar-BgLBx1ae.cjs');
var widgets_disclosure = require('../widgets/disclosure.cjs');
var widgets_stories = require('../widgets/stories.cjs');
var widgets_toastStack = require('../chunks/toast-stack-C-_JZELF.cjs');
var widgets_modal = require('../chunks/sheet-DSNgdY--.cjs');
var widgets_menu = require('../chunks/menu-CS3x6XHP.cjs');
var widgets_odometer = require('../chunks/progress-ring-9Sx3iaR5.cjs');
var widgets_skeletonReveal = require('../chunks/skeleton-reveal-gq1Ri9Wz.cjs');
var widgets_starRating = require('../widgets/star-rating.cjs');
var widgets_milestones = require('../widgets/milestones.cjs');
var widgets_masonryFlow = require('../widgets/masonry-flow.cjs');
var widgets_compare = require('../widgets/compare.cjs');
var widgets_cubeGallery = require('../widgets/cube-gallery.cjs');
var widgets_dock = require('../widgets/dock.cjs');
var widgets_navMorph = require('../chunks/nav-morph-tHfcsjbp.cjs');
var widgets_menuToggle = require('../chunks/menu-toggle-C1fRD0N3.cjs');
var widgets_tip = require('../chunks/tip-BC-haGI8.cjs');
var widgets_stepper = require('../widgets/stepper.cjs');
var widgets_pagination = require('../chunks/pagination-DW0Dt3Gb.cjs');
var widgets_segmented = require('../chunks/segmented-lXlu1rUW.cjs');
var widgets_switch = require('../chunks/switch-PiPTXQim.cjs');
var widgets_kanban = require('../widgets/kanban.cjs');
var widgets_swipeDeck = require('../widgets/swipe-deck.cjs');
var widgets_weatherCard = require('../chunks/weather-card-BdgucLqE.cjs');
var widgets_pullCord = require('../widgets/pull-cord.cjs');
var widgets_datePicker = require('../chunks/date-picker-jq5-oeUh.cjs');
var widgets_colorPicker = require('../chunks/color-picker-CDp9g8MW.cjs');
var widgets_fileDrop = require('../widgets/file-drop.cjs');
var widgets_keyframeEditor = require('../widgets/keyframe-editor.cjs');
var widgets_musicPlayer = require('../widgets/music-player.cjs');
var widgets_volumeKnob = require('../widgets/volume-knob.cjs');
var widgets_equalizer = require('../chunks/equalizer-DcVb7jHq.cjs');
var widgets_lyrics = require('../chunks/lyrics-C43Md46Q.cjs');
var widgets_barChart = require('../widgets/bar-chart.cjs');
var widgets_gauge = require('../widgets/gauge.cjs');
var widgets_sparkline = require('../chunks/sparkline-DBceMJ6E.cjs');
var widgets_kpi = require('../widgets/kpi.cjs');
var widgets_addToCart = require('../widgets/add-to-cart.cjs');
var widgets_cartDrawer = require('../chunks/cart-drawer-BZiPo2Z9.cjs');
var widgets_productGallery = require('../chunks/product-gallery-DsFtqPvF.cjs');
var widgets_countdown = require('../chunks/countdown-CHs1xAOh.cjs');
var widgets_messageList = require('../widgets/message-list.cjs');
var widgets_reactions = require('../chunks/reactions-B-OApmun.cjs');
var widgets_notificationBell = require('../widgets/notification-bell.cjs');
var widgets_presence = require('../chunks/presence-TtKBSV7p.cjs');
var widgets_leaderboard = require('../chunks/leaderboard-DVFDG4Vr.cjs');
var widgets_xpBar = require('../chunks/xp-bar-BghL6ui1.cjs');
var widgets_badgeWall = require('../chunks/badge-wall-WVQHsC7x.cjs');
var widgets_prizeWheel = require('../chunks/prize-wheel-BwWWaSxv.cjs');
var widgets_globe = require('../chunks/globe-PjMxheLu.cjs');
var widgets_locationCard = require('../chunks/location-card-C1sy9Iv8.cjs');
var widgets_field = require('../chunks/field-D5L3HaWA.cjs');
var widgets_otp = require('../chunks/otp-BC4o6tAr.cjs');
var widgets_uploadProgress = require('../chunks/upload-progress-D82m-deu.cjs');
var widgets_chatComposer = require('../widgets/chat-composer.cjs');
var widgets_suggestionChips = require('../chunks/suggestion-chips-D5wfY3x_.cjs');
var widgets_voiceButton = require('../chunks/voice-button-DjzT1exA.cjs');
var widgets_commandPalette = require('../chunks/command-palette-jzhF00lD.cjs');
var widgets_shortcut = require('../widgets/shortcut.cjs');
var widgets_clockControl = require('../widgets/clock-control.cjs');
var widgets_hydrate = require('../widgets/hydrate.cjs');
var widgets_redEnvelope = require('../widgets/red-envelope.cjs');
var widgets_festivalBanner = require('../chunks/festival-banner-Bt17Zp0y.cjs');
var widgets_terminal = require('../widgets/terminal.cjs');
var widgets_retroButton = require('../chunks/retro-button-DKcgAXm5.cjs');
var widgets_organicCard = require('../widgets/organic-card.cjs');
var widgets_liquidNav = require('../widgets/liquid-nav.cjs');
var widgets_hudPanel = require('../widgets/hud-panel.cjs');
var widgets_radar = require('../chunks/radar-Ce8W68C5.cjs');
var widgets_stickyWall = require('../widgets/sticky-wall.cjs');
var widgets_sketchChart = require('../widgets/sketch-chart.cjs');
var widgets_themeSwitcher = require('../widgets/theme-switcher.cjs');
var widgets_themeSurface = require('../widgets/theme-surface.cjs');
var widgets_gyroCard = require('../widgets/gyro-card.cjs');
var widgets_gestureSticker = require('../widgets/gesture-sticker.cjs');
var widgets_panorama = require('../widgets/panorama.cjs');
var widgets_spatialCard = require('../widgets/spatial-card.cjs');
var widgets_codeExport = require('../chunks/code-export-Ca5GV4nz.cjs');
var widgets_propPanel = require('../chunks/prop-panel-yIeljAtu.cjs');
var widgets_motion = require('../widgets/motion.cjs');
var widgets_pluginStore = require('../widgets/plugin-store.cjs');
var widgets_chapterNav = require('../widgets/chapter-nav.cjs');
var widgets_scene = require('../widgets/scene.cjs');
var widgets_lottie = require('../widgets/lottie.cjs');
var widgets_lottieIcon = require('../chunks/lottie-icon-BuhN8B4x.cjs');
var widgets_genArt = require('../widgets/gen-art.cjs');
var widgets_bgGenerator = require('../chunks/bg-generator-BmxkIksO.cjs');
var widgets_videoCard = require('../widgets/video-card.cjs');
var widgets_heroVideo = require('../widgets/hero-video.cjs');
var widgets_motionPrefs = require('../widgets/motion-prefs.cjs');
var widgets_pauseAll = require('../widgets/pause-all.cjs');
var widgets_perfMonitor = require('../widgets/perf-monitor.cjs');
var widgets_workerCanvas = require('../chunks/worker-canvas-DvcTtztC.cjs');
var widgets_motionSpec = require('../widgets/motion-spec.cjs');
var widgets_nativePreview = require('../widgets/native-preview.cjs');
var widgets_pluginCard = require('../widgets/plugin-card.cjs');
var widgets_installButton = require('../widgets/install-button.cjs');
var widgets_scrollScene = require('../chunks/scroll-scene-BZnBTz0c.cjs');
var widgets_motionInspector = require('../widgets/motion-inspector.cjs');
var widgets_routeTransition = require('../widgets/route-transition.cjs');
var widgets_textSplitter = require('../widgets/text-splitter.cjs');
var widgets_scrollRing = require('../widgets/scroll-ring.cjs');
var widgets_parallaxLayers = require('../widgets/parallax-layers.cjs');
var widgets_smoothScroll = require('../widgets/smooth-scroll.cjs');
var widgets_glScene = require('../chunks/gl-scene-TK59U2nw.cjs');
var widgets_gpuParticles = require('../chunks/gpu-particles-BNeNYjzn.cjs');
var widgets_shaderBackdrop = require('../chunks/shader-backdrop-nPGiwRKT.cjs');
var widgets_lottiePlayer = require('../chunks/lottie-player-YZgXsfOh.cjs');
var widgets_rive = require('../chunks/rive-DBylV2qX.cjs');
var widgets_tokenEditor = require('../widgets/token-editor.cjs');
var widgets_physicsPlayground = require('../chunks/physics-playground-93_L-CMd.cjs');
var widgets_fileTree = require('../widgets/file-tree.cjs');
var widgets_downloadMenu = require('../widgets/download-menu.cjs');
var widgets_titleSequence = require('../widgets/title-sequence.cjs');
var widgets_motionPrompt = require('../widgets/motion-prompt.cjs');
var widgets_megaMenu = require('../chunks/nav-flyout-Hvupezkm.cjs');
var widgets_fullscreenMenu = require('../widgets/fullscreen-menu.cjs');
var widgets_breadcrumbs = require('../widgets/breadcrumbs.cjs');
var components_mo = require('./mo.cjs');
var widgets_gravityWell = require('../widgets/gravity-well.cjs');
var widgets_liquidMetal = require('../widgets/liquid-metal.cjs');
var widgets_reactionField = require('../widgets/reaction-field.cjs');
var widgets_inkFlow = require('../widgets/ink-flow.cjs');
var widgets_fluidType = require('../widgets/fluid-type.cjs');
var widgets_magneticField = require('../widgets/magnetic-field.cjs');
var widgets_elasticMesh = require('../widgets/elastic-mesh.cjs');
var widgets_springLab = require('../widgets/spring-lab.cjs');
var widgets_bezierLab = require('../widgets/bezier-lab.cjs');
var widgets_textLoupe = require('../widgets/text-loupe.cjs');
var widgets_revisionReveal = require('../widgets/revision-reveal.cjs');
var widgets_holdAction = require('../widgets/hold-action.cjs');
var widgets_scrubNumber = require('../widgets/scrub-number.cjs');
var widgets_flightStatus = require('../widgets/flight-status.cjs');
var widgets_transitProgress = require('../widgets/transit-progress.cjs');
var widgets_sunTimeline = require('../widgets/sun-timeline.cjs');
var widgets_deliveryTracker = require('../widgets/delivery-tracker.cjs');
var widgets_glucoseSparkline = require('../widgets/glucose-sparkline.cjs');
var widgets_coffeeTimer = require('../widgets/coffee-timer.cjs');
var widgets_vitalWave = require('../widgets/vital-wave.cjs');
var widgets_orbitPass = require('../widgets/orbit-pass.cjs');
var widgets_meterCountdown = require('../widgets/meter-countdown.cjs');
var widgets_raceTelemetry = require('../widgets/race-telemetry.cjs');
var widgets_workoutPlayer = require('../widgets/workout-player.cjs');
var widgets_statusPill = require('../widgets/status-pill.cjs');
var widgets_rideStatus = require('../widgets/ride-status.cjs');
var widgets_routeSparkline = require('../widgets/route-sparkline.cjs');
var widgets_activityWall = require('../widgets/activity-wall.cjs');
var widgets_luminousSwitch = require('../widgets/luminous-switch.cjs');
var widgets_particleIcon = require('../widgets/particle-icon.cjs');
var widgets_particleButton = require('../widgets/particle-button.cjs');
var widgets_haloSegmented = require('../widgets/halo-segmented.cjs');
var widgets_haloSlider = require('../widgets/halo-slider.cjs');
var widgets_orbitProgress = require('../widgets/orbit-progress.cjs');
var momentsKit22 = require('../chunks/moments-kit-22-EqdBisD4.cjs');
var momentsKit23 = require('../chunks/moments-kit-23-wN5G3c8z.cjs');
var toyKit24 = require('../chunks/toy-kit-24-DJKoz3sg.cjs');
var toyFace = require('../chunks/toy-face-BvBlrUVE.cjs');
var scenes18 = require('../chunks/scenes-18-Cqm6z6NM.cjs');
var quietKit34 = require('../chunks/quiet-kit-34-DsHajLVs.cjs');
var kit$1 = require('../chunks/kit-C_3DI3OU.cjs');
var actionButton = require('../chunks/action-button-1udXblzI.cjs');
var button$1 = require('../chunks/button-kG77zm7m.cjs');
var tabs = require('../chunks/tabs-DNt4jVp0.cjs');
var card$1 = require('../chunks/card-Cw7e7qof.cjs');
var input = require('../chunks/input-CrJUeUTh.cjs');
var base = require('../chunks/base-Gf7P220y.cjs');
var springSolver = require('../chunks/spring-solver-BGXLJOaM.cjs');
var glassKit33 = require('../chunks/glass-kit-33-C9mm2MTn.cjs');
var lineLoops18 = require('../chunks/line-loops-18-Tf8q8dyy.cjs');
var agentKit18 = require('../chunks/agent-kit-18-Dt3bE7lY.cjs');
var machineKit32 = require('../chunks/machine-kit-32-DnBGaL0p.cjs');
var benchKit31 = require('../chunks/bench-kit-31-DAB5m6G6.cjs');
var shapeKit28 = require('../chunks/shape-kit-28-DflzS6TI.cjs');
var spatialKit27 = require('../chunks/spatial-kit-27-BrcKbb8m.cjs');
var gadgetKit26 = require('../chunks/gadget-kit-26-BBz8EYKz.cjs');
var deskKit25 = require('../chunks/desk-kit-25-BQZKH9Es.cjs');
var inspiredKit21 = require('../chunks/inspired-kit-21-XNsaKhjX.cjs');
var snapKit20 = require('../chunks/snap-kit-20-xrvmz2bp.cjs');
var flingKit19 = require('../chunks/fling-kit-19-Dn1Z-N7u.cjs');
var dampedKit18 = require('../chunks/damped-kit-18-8i_yAX28.cjs');
var springKit17 = require('../chunks/spring-kit-17-DCNYNLWf.cjs');
var kit12 = require('../chunks/kit-12-AciliMoc.cjs');
var kit15 = require('../chunks/kit-15-MEzLrdpE.cjs');
var kit13 = require('../chunks/kit-13-DMaXRfXE.cjs');
var kit = require('../chunks/kit-CQHL2NRT.cjs');
var loaders = require('../chunks/loaders-B4lR5qin.cjs');
var viewport = require('../chunks/viewport-5zWD9mRI.cjs');

/** Collects what a demo makes, to start it once it is in the page and destroy it all at once. */
function bag() {
    const all = [];
    const starts = [];
    return {
        keep(x) {
            all.push(x);
            return x;
        },
        on(fn) {
            all.push({ destroy: fn });
        },
        /** Runs once the demo is in the page (what measures itself, or starts a loop). */
        later(fn) {
            starts.push(fn);
        },
        done(el) {
            return { el, start: () => starts.splice(0).forEach((f) => f()), destroy: () => all.splice(0).forEach((x) => x.destroy()) };
        },
    };
}

// The docs demos of GlassButton and GlassActionButton (docs/demos/glass-button-*.tsx,
// glass-action-button-*.tsx), built with the plain-DOM ports. Classes and copy are the demos' own.
// MIT — https://github.com/bilalgursen/liquid-glass
const icon$3 = (name) => kit$1.hugeicon(name);
/** A button with the demo's Tailwind classes (prefixed for the library's CSS). */
const button = (label, o = {}) => {
    const { class: own, ...rest } = o;
    return button$1.glassButton({ ...rest, label, className: own ? kit$1.tw(own) : undefined });
};
// Clear glass bends whatever sits behind it: here, only a fine grid centred on the glass.
function buttonClear() {
    const b = button('Play', { size: 'xl', tint: 0, icon: icon$3('play'), iconPosition: 'start' });
    return { el: kit$1.h('div', { class: 'relative isolate flex h-72 w-full max-w-xl items-center justify-center' }, kit$1.demoGrid(13, 7), b.el), destroy: b.destroy };
}
// One row per prop, its values side by side. The buttons of a row sit 10 px apart.
function buttonProps() {
    const k = bag();
    const row = (prop, ...kids) => kit$1.h('div', { class: 'flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6' }, kit$1.h('code', { class: 'w-20 shrink-0 font-mono text-xs text-neutral-600 dark:text-neutral-400' }, prop), kit$1.h('div', { class: 'relative isolate flex flex-wrap items-center gap-2.5' }, ...kids));
    const b = (label, o = {}) => k.keep(button(label, o)).el;
    const plus = b(icon$3('plus'), { size: 'lg', material: 'tinted', class: 'w-12 bg-amber-500 !px-0 text-neutral-950', attrs: { 'aria-label': 'Add' } });
    const el = kit$1.h('div', { class: 'flex w-full max-w-xl flex-col gap-10' }, row('material', b('Clear', { size: 'lg' }), b('Save', { size: 'lg', material: 'tinted', class: 'bg-blue-600 text-white' }), b('Delete', { size: 'lg', material: 'tinted', class: 'bg-rose-600 text-white' }), b('Share', { size: 'lg', material: 'tinted', class: 'border border-black/15 bg-white text-neutral-900' })), row('tint', ...[0, 0.25, 0.5, 0.75, 1].map((tint) => kit$1.h('span', { class: 'relative isolate' }, kit$1.h('span', { 'aria-hidden': 'true', class: 'absolute top-1/2 left-1/2 -z-10 size-16 -translate-1/2 rounded-full bg-[#ff6b35]' }), b(String(tint), { size: 'lg', tint, class: 'w-20 px-0' })))), row('size', ...['sm', 'md', 'lg', 'xl'].map((size) => b(size, { size, material: 'tinted', class: 'bg-emerald-600 text-white' }))), row('icon', b('Back', { size: 'lg', icon: icon$3('arrowleft02'), iconPosition: 'start' }), b('Next', { size: 'lg', material: 'tinted', class: 'bg-violet-600 text-white', icon: icon$3('arrowright02') }), plus), row('pull', b('Hold and drag', { size: 'lg', material: 'tinted', class: 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900' }), b('Stays put', { size: 'lg', pull: false })));
    return k.done(el);
}
// Tinted glass takes the button's own background class. Top row: your colours. Bottom row: the four sizes.
function buttonTinted() {
    const k = bag();
    const b = (label, o) => k.keep(button(label, o)).el;
    return k.done(kit$1.h('div', { class: 'flex flex-col items-center gap-10' }, kit$1.h('div', { class: 'flex flex-wrap items-center justify-center gap-3' }, b('Continue', { material: 'tinted', size: 'lg', class: 'bg-blue-600 text-white' }), b('Publish', { material: 'tinted', size: 'lg', class: 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900' }), b('Delete', { material: 'tinted', size: 'lg', class: 'bg-rose-600 text-white' }), b('Cancel', { material: 'tinted', size: 'lg', class: 'border border-black/15 bg-white text-neutral-900' })), kit$1.h('div', { class: 'flex flex-wrap items-center justify-center gap-3' }, b('Small', { material: 'tinted', size: 'sm', class: 'bg-emerald-600 text-white' }), b('Medium', { material: 'tinted', size: 'md', class: 'bg-emerald-600 text-white' }), b('Large', { material: 'tinted', size: 'lg', class: 'bg-emerald-600 text-white' }), b('Extra large', { material: 'tinted', size: 'xl', class: 'bg-emerald-600 text-white' }))));
}
// `asChild` puts the glass on your own element: it stays a real link.
function buttonLink() {
    const b = button('Read the docs', { material: 'tinted', size: 'lg', icon: icon$3('arrowright02'), class: 'bg-violet-600 text-white', href: 'https://liquidglass.onemorethink.dev/docs' });
    return {
        el: kit$1.h('div', { class: 'flex flex-col items-center gap-6 text-center' }, kit$1.h('div', {}, kit$1.h('p', { class: 'text-3xl font-semibold tracking-tight text-neutral-900 dark:text-white' }, 'Start building'), kit$1.h('p', { class: 'mt-2 text-base text-neutral-600 dark:text-neutral-400' }, 'Everything you need is in the docs.')), b.el),
        destroy: b.destroy,
    };
}
// Clear glass over colour: flat discs of colour on a dark scene and a dark scrim over them.
function buttonScrim() {
    const k = bag();
    return k.done(kit$1.h('div', { class: 'relative isolate flex h-96 w-full max-w-2xl flex-col items-start justify-end overflow-hidden rounded-3xl bg-[#0b1030] p-8' }, kit$1.h('div', { 'aria-hidden': 'true', class: 'absolute inset-0 -z-20' }, kit$1.h('span', { class: 'absolute -top-24 -left-16 size-80 rounded-full bg-[#22d3ee]' }), kit$1.h('span', { class: 'absolute -top-32 right-4 size-72 rounded-full bg-[#a855f7]' }), kit$1.h('span', { class: 'absolute -right-20 -bottom-28 size-96 rounded-full bg-[#ec4899]' }), kit$1.h('span', { class: 'absolute -bottom-40 left-24 size-80 rounded-full bg-[#1d4ed8]' })), kit$1.h('div', { 'aria-hidden': 'true', class: 'absolute inset-0 -z-10 bg-black/35' }), kit$1.h('p', { class: 'text-xs font-semibold tracking-[0.18em] text-white/70' }, 'TROMSØ · WINTER SEASON'), kit$1.h('h3', { class: 'mt-2 max-w-sm text-4xl leading-[1.05] font-semibold tracking-tight text-white' }, 'Chase the northern lights'), kit$1.h('div', { class: 'mt-6 flex flex-wrap gap-3' }, k.keep(button('Plan the trip', { size: 'lg', tint: 0.35, icon: icon$3('arrowright02') })).el, k.keep(button('Watch the film', { size: 'lg', tint: 0.15, icon: icon$3('play'), iconPosition: 'start' })).el)));
}
// The glass takes the button's own corners: fine ruled lines show the bend along the edges.
function buttonCorners() {
    const k = bag();
    return k.done(kit$1.h('div', { class: 'relative isolate flex h-72 w-full max-w-2xl flex-wrap items-center justify-center gap-4 overflow-hidden rounded-3xl' }, kit$1.h('div', { 'aria-hidden': 'true', class: 'absolute inset-0 -z-10 flex flex-col justify-between' }, ...Array.from({ length: 33 }, () => kit$1.h('span', { class: 'h-px bg-black/10 dark:bg-white/10' }))), k.keep(button('New project', { size: 'xl', tint: 0.3, class: 'rounded-2xl', icon: icon$3('plus'), iconPosition: 'start' })).el, k.keep(button('Open', { size: 'xl', material: 'tinted', class: 'rounded-2xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-900' })).el));
}
// Hold a button and drag away (`pull`): it comes after the pointer through a rubber band. Behind
// them a ruler to read the stretch against, one thin line per tick, fainter towards the ends.
function buttonPull() {
    const TICKS = 61;
    const k = bag();
    return k.done(kit$1.h('div', { class: 'relative isolate flex h-72 w-full max-w-xl items-center justify-center gap-4 overflow-hidden' }, kit$1.h('div', { 'aria-hidden': 'true', class: 'absolute top-1/2 left-1/2 -z-10 flex -translate-x-1/2 -translate-y-1/2 items-center gap-[7px]' }, ...Array.from({ length: TICKS }, (_, i) => kit$1.h('span', {
        class: `w-px bg-black/15 dark:bg-white/15 ${i % 10 === 0 ? 'h-28' : i % 5 === 0 ? 'h-20' : 'h-10'}`,
        style: { opacity: Math.min(1, (1 - Math.abs(i - (TICKS - 1) / 2) / ((TICKS - 1) / 2)) / 0.4) },
    }))), k.keep(button(icon$3('plus'), { size: 'lg', tint: 0.2, class: 'w-12 !px-0', attrs: { 'aria-label': 'Add' } })).el, k.keep(button('Hold and drag', { size: 'lg', tint: 0.2 })).el, k.keep(button(icon$3('mic01'), { size: 'lg', material: 'tinted', class: 'w-12 bg-neutral-900 !px-0 text-white dark:bg-white dark:text-neutral-900', attrs: { 'aria-label': 'Record' } })).el));
}
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
// Press it: the arrow droplet melts into the button and stays merged. "Start over" splits it off
// again. `sweep` opens the wave as a ring from the button, its colours turned blue.
function actionBasic() {
    const BLUE = ['#0b3fb8', '#0a6cff', '#5aa9ff', '#d6e9ff'];
    const b = actionButton.glassActionButton({
        label: 'Deploy to production',
        size: 'lg',
        material: 'tinted',
        className: kit$1.tw('bg-[#0a6cff] text-white'),
        pendingLabel: 'Deploying',
        successLabel: 'Deployed',
        onAction: () => wait(1400),
        sweep: { from: 'center', colors: BLUE },
    });
    const again = kit$1.h('button', { type: 'button', class: 'flex cursor-pointer items-center gap-1.5 text-sm text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white' }, kit$1.hugeicon('rotateccw', kit$1.tw('size-3.5')), 'Start over');
    again.addEventListener('click', () => b.reset());
    return { el: kit$1.h('div', { class: 'flex flex-col items-center gap-6' }, b.el, again), destroy: b.destroy };
}
// Left: `resetAfter` splits the droplet off again after a success. Right: a rejected action splits
// it off at once, and `errorLabel` says so until the next press.
function actionReset() {
    const k = bag();
    const add = k.keep(actionButton.glassActionButton({
        label: 'Add to cart',
        size: 'lg',
        material: 'tinted',
        className: kit$1.tw('bg-blue-600 text-white'),
        icon: icon$3('plus'),
        pendingLabel: 'Adding',
        successLabel: 'Added',
        resetAfter: 2400,
        onAction: () => wait(900),
    }));
    const send = k.keep(actionButton.glassActionButton({
        label: 'Send (fails)',
        size: 'lg',
        material: 'tinted',
        className: kit$1.tw('bg-rose-600 text-white'),
        pendingLabel: 'Sending',
        errorLabel: 'Not sent, retry',
        onAction: () => wait(900).then(() => Promise.reject(new Error('Offline'))),
    }));
    return k.done(kit$1.h('div', { class: 'flex flex-wrap items-center justify-center gap-x-8 gap-y-5' }, add.el, send.el));
}

// The docs demos of GlassBadge (docs/demos/glass-badge-*.tsx), built with the plain-DOM ports.
// MIT — https://github.com/bilalgursen/liquid-glass
/** A badge with the demo's Tailwind classes; it starts once the demo is in the page. */
const badge = (k, text, o = {}) => {
    const { class: own, ...rest } = o;
    const b = k.keep(widgets_glassBadge.glassBadge({ ...rest, text, className: own ? kit$1.tw(own) : undefined }));
    k.later(b.start);
    return b.el;
};
// A plain card with one orange badge on its corner. Hover the card: the text flows faster.
function badgeBasic() {
    const k = bag();
    // The month we are in, in Turkish.
    const month = new Intl.DateTimeFormat('tr-TR', { month: 'long' }).format(new Date());
    return k.done(kit$1.h('div', { class: 'relative w-full max-w-xs rounded-[28px] border border-neutral-950/15 p-6 dark:border-white/20' }, kit$1.h('p', { class: 'font-display text-2xl text-neutral-950 dark:text-white' }, month), kit$1.h('p', { class: 'mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400' }, 'Sliders, switches and checkboxes, now in liquid glass.'), badge(k, 'New', { class: 'absolute -top-2.5 -right-2.5 bg-orange-600' })));
}
// `bg-*` is the glass colour, `text-*` the flowing text, `dotColor` the separator.
function badgeColors() {
    const apps = [
        { name: 'Notes', tile: 'bg-[#ffd60a]', badge: 'bg-neutral-900 text-white', dot: '#ffd60a', label: 'Beta' },
        { name: 'Radio', tile: 'bg-[#ff375f]', badge: 'bg-white text-neutral-900', dot: '#ff375f', label: 'Live' },
        { name: 'Studio', tile: 'bg-[#0a84ff]', badge: 'bg-amber-400 text-neutral-900', dot: '#ffffff', label: 'Pro' },
    ];
    const k = bag();
    return k.done(kit$1.h('div', { class: 'flex flex-wrap items-start justify-center gap-10' }, ...apps.map((app) => kit$1.h('div', { class: 'flex flex-col items-center gap-3' }, kit$1.h('div', { class: `relative size-28 rounded-[30px] ${app.tile}` }, badge(k, app.label, { class: `absolute -top-2 -right-3 ${app.badge}`, dotColor: app.dot })), kit$1.h('p', { class: 'text-sm font-medium text-neutral-900 dark:text-white' }, app.name)))));
}
// One badge, six colours: any `bg-*` with a `text-*` that reads on it, and a `dotColor` a shade away.
function badgePalette() {
    const swatches = [
        { label: 'Open', badge: 'bg-emerald-600 text-white', dot: '#a7f3d0' },
        { label: 'Sale', badge: 'bg-rose-600 text-white', dot: '#fecdd3' },
        { label: 'Soon', badge: 'bg-amber-400 text-neutral-900', dot: '#78350f' },
        { label: 'Beta', badge: 'bg-sky-500 text-white', dot: '#e0f2fe' },
        { label: 'Pro', badge: 'bg-violet-600 text-white', dot: '#ddd6fe' },
        { label: 'New', badge: 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900', dot: '#f97316' },
    ];
    const k = bag();
    return k.done(kit$1.h('div', { class: 'grid w-full max-w-md grid-cols-3 gap-2' }, ...swatches.map((swatch) => kit$1.h('div', { class: 'relative flex flex-col items-center gap-4 rounded-3xl bg-white px-4 py-7 dark:bg-neutral-800' }, badge(k, swatch.label, { class: swatch.badge, dotColor: swatch.dot }), kit$1.h('code', { class: 'text-xs text-neutral-600 dark:text-neutral-400' }, swatch.badge.split(' ')[0])))));
}
// A rose badge on the corner of a product: half over the yellow cover, half over the page.
function badgeProduct() {
    const k = bag();
    return k.done(kit$1.h('div', { class: 'relative w-full max-w-xs' }, kit$1.h('div', { class: 'flex aspect-[4/3] items-center justify-center rounded-[28px] bg-[#ffd60a]' }, kit$1.h('span', { class: 'flex size-40 items-center justify-center rounded-full bg-neutral-900' }, kit$1.h('span', { class: 'flex size-14 items-center justify-center rounded-full bg-[#ff375f]' }, kit$1.h('span', { class: 'size-2 rounded-full bg-[#ffd60a]' })))), kit$1.h('div', { class: 'mt-4 flex items-baseline justify-between gap-4 px-1' }, kit$1.h('p', { class: 'text-[17px] font-semibold tracking-tight text-neutral-900 dark:text-white' }, 'Night Drive LP'), kit$1.h('p', { class: 'text-[15px] text-neutral-600 tabular-nums dark:text-neutral-400' }, kit$1.h('s', {}, '$26'), ' ', kit$1.h('span', { class: 'font-semibold text-neutral-900 dark:text-white' }, '$18'))), badge(k, 'Sale', { class: 'absolute -top-2.5 -right-2.5 bg-rose-600', dotColor: '#ffd60a' })));
}
// An orange badge on one item of a dock: it hangs off its button's corner.
function badgeDock() {
    const items = [
        { label: 'Home', icon: 'home01', active: true },
        { label: 'Search', icon: 'search01' },
        { label: 'Library', icon: 'library' },
        { label: 'Store', icon: 'shoppingbag01', badge: 'New' },
    ];
    const k = bag();
    return k.done(kit$1.h('nav', { 'aria-label': 'Dock', class: 'flex items-center gap-1.5 rounded-full bg-white p-2 dark:bg-neutral-800' }, ...items.map((item) => kit$1.h('button', {
        type: 'button',
        'aria-label': item.label,
        class: `relative flex size-14 items-center justify-center rounded-full ${item.active ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900' : 'text-neutral-500 dark:text-neutral-400'}`,
    }, kit$1.hugeicon(item.icon, kit$1.tw('size-6')), item.badge ? badge(k, item.badge, { class: 'absolute -top-3 left-8 bg-orange-500', dotColor: '#fff7ed' }) : null))));
}
// A lower `tint` lets more of the backdrop through: the bands of the cover show in the glass.
function badgeTint() {
    const bands = ['bg-[#0a84ff]', 'bg-[#ff375f]', 'bg-[#ffd60a]', 'bg-[#30d158]'];
    const k = bag();
    return k.done(kit$1.h('div', { class: 'relative isolate w-full max-w-sm overflow-hidden rounded-[32px] p-7 pt-36' }, kit$1.h('div', { 'aria-hidden': 'true', class: 'absolute inset-0 -z-10 flex' }, ...bands.map((band) => kit$1.h('span', { class: `flex-1 ${band}` }))), kit$1.h('p', { class: 'text-2xl font-semibold tracking-tight text-white' }, 'Colour Fields'), kit$1.h('p', { class: 'mt-1 text-[15px] text-white/80' }, 'Tonight, 21:00 · Hall B'), badge(k, 'Sold out', { class: 'absolute top-5 left-5 w-24 bg-black text-white', tint: 0.35, speed: 0.25, dotColor: '#ffd60a' })));
}
// Without a position class the badge flows inline, next to a label.
function badgeInline() {
    const plans = [
        { name: 'Starter', price: '$0', note: 'One project, community support' },
        { name: 'Team', price: '$24', note: 'Unlimited projects, shared library', badge: 'Popular' },
        { name: 'Scale', price: '$96', note: 'Audit log, SSO and priority support' },
    ];
    const k = bag();
    return k.done(kit$1.h('ul', { class: 'flex w-full max-w-md flex-col gap-2' }, ...plans.map((plan) => kit$1.h('li', { class: 'relative flex items-center gap-4 rounded-2xl bg-white px-5 py-4 dark:bg-neutral-800' }, kit$1.h('span', { class: 'min-w-0 flex-1' }, kit$1.h('span', { class: 'flex items-center gap-2.5' }, kit$1.h('span', { class: 'text-[17px] font-semibold tracking-tight text-neutral-900 dark:text-white' }, plan.name), plan.badge ? badge(k, plan.badge, { class: 'w-[72px] bg-violet-600', dotColor: '#c4b5fd' }) : null), kit$1.h('span', { class: 'mt-0.5 block text-sm text-neutral-500 dark:text-neutral-400' }, plan.note)), kit$1.h('span', { class: 'text-xl font-semibold tracking-tight text-neutral-900 tabular-nums dark:text-white' }, plan.price)))));
}

// A number that rolls to its new value, digit by digit, as NumberFlow (@number-flow/react, MIT,
// github.com/barvian/number-flow) does in the tabs demo: each digit is a wheel of 0–9 that
// spins to its place, digits that come or go fade in or out and the width follows. A small
// stand-in written for the demo, not NumberFlow itself.
/** NumberFlow's default spin: 900 ms on a spring-like curve. */
const SPIN = '900ms linear(0,.005,.019,.039,.066,.096,.129,.165,.202,.24,.278,.316,.354,.39,.426,.461,.494,.526,.557,.586,.614,.64,.665,.689,.711,.731,.751,.769,.786,.802,.817,.831,.844,.856,.867,.877,.887,.896,.904,.912,.919,.925,.931,.937,.942,.947,.951,.955,.959,.962,.965,.968,.971,.973,.976,.978,.98,.981,.983,.984,.986,.987,.988,.989,.99,.991,.992,.992,.993,.994,.994,.995,.995,.996,.996,.997,.997,.998,.998,.998,.999,.999,1)';
function numberFlow(value, locales = 'en-US') {
    const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = kit$1.h('span', { style: { display: 'inline-flex', alignItems: 'baseline', whiteSpace: 'nowrap' } });
    const sr = kit$1.h('span', { class: 'sr-only' });
    const row = kit$1.h('span', { 'aria-hidden': 'true', style: { display: 'inline-flex', alignItems: 'baseline', transition: reduce ? '' : `width ${SPIN}` } });
    root.append(sr, row);
    let slots = [];
    /** The characters of a value, each with a key that stays with its place (counted from the point). */
    const keyed = (text) => {
        const point = text.indexOf('.') < 0 ? text.length : text.indexOf('.');
        return [...text].map((char, i) => ({ char, key: i < point ? `i${point - i}` : i === point ? 'p' : `f${i - point}` }));
    };
    const place = (wheel, digit) => (wheel.style.transform = `translateY(${-digit * 10}%)`);
    const make = (char, key) => {
        const el = kit$1.h('span', { style: { display: 'inline-block', position: 'relative', overflow: 'hidden', height: '1lh', verticalAlign: 'bottom' } });
        if (!/\d/.test(char)) {
            el.textContent = char;
            return { key, el, char };
        }
        const wheel = kit$1.h('span', { style: { display: 'flex', flexDirection: 'column', transition: reduce ? '' : `transform ${SPIN}` } });
        for (let d = 0; d < 10; d++)
            wheel.append(kit$1.h('span', { style: { display: 'block', height: '1lh', textAlign: 'center' } }, String(d)));
        el.append(wheel);
        el.style.width = '1ch';
        place(wheel, Number(char));
        return { key, el, wheel, char };
    };
    const set = (next, first = false) => {
        const text = new Intl.NumberFormat(locales).format(next);
        sr.textContent = text;
        const want = keyed(text);
        const old = new Map(slots.map((s) => [s.key, s]));
        const out = [];
        for (const { char, key } of want) {
            const was = old.get(key);
            if (was && (was.wheel ? /\d/.test(char) : was.char === char)) {
                old.delete(key);
                if (was.wheel)
                    place(was.wheel, Number(char));
                was.char = char;
                out.push(was);
            }
            else
                out.push(make(char, key));
        }
        // What goes fades and narrows away; what comes fades in.
        for (const gone of old.values()) {
            if (first || reduce)
                gone.el.remove();
            else {
                const w = gone.el.getBoundingClientRect().width;
                gone.el.animate([{ opacity: 1, width: `${w}px` }, { opacity: 0, width: '0px' }], { duration: 450, easing: 'ease-out' }).finished.then(() => gone.el.remove(), () => gone.el.remove());
            }
        }
        let before = null;
        for (let i = out.length - 1; i >= 0; i--) {
            const s = out[i];
            if (!s.el.isConnected || s.el.parentNode !== row || s.el.nextSibling !== before)
                row.insertBefore(s.el, before);
            if (!first && !reduce && !slots.includes(s)) {
                if (s.wheel) {
                    // A new digit rolls up into place from 0.
                    s.wheel.style.transition = 'none';
                    place(s.wheel, 0);
                    void s.wheel.offsetHeight;
                    s.wheel.style.transition = `transform ${SPIN}`;
                    place(s.wheel, Number(s.char));
                }
                s.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' });
            }
            before = s.el;
        }
        slots = out;
    };
    set(value, true);
    return { el: root, set: (v) => set(v) };
}

// The docs demos of GlassTabs (docs/demos/glass-tabs-*.tsx), built with the plain-DOM ports.
// MIT — https://github.com/bilalgursen/liquid-glass
const icon$2 = (name) => kit$1.hugeicon(name);
/** Words in the page's language (its `lang`), chosen by CSS so the first paint is already right. */
const say = (en, tr) => kit$1.h('span', {}, kit$1.h('span', { class: '[&:lang(tr)]:hidden' }, en), kit$1.h('span', { class: 'hidden [&:lang(tr)]:inline' }, tr));
// Click or drag: the selection slides as a lens that bends the labels it passes. The figure rolls
// to its new value. On a phone under 360px the four large segments are wider than the screen: the
// small ones fit.
function tabsBasic() {
    const distance = { day: 8.4, week: 52.1, month: 214, year: 2480 };
    const k = bag();
    let range = 'week';
    const figure = numberFlow(distance[range]);
    const caption = kit$1.h('p', { class: 'mt-2 text-sm text-neutral-600 dark:text-neutral-400' }, `Distance this ${range}`);
    const stage = kit$1.h('div', { class: 'flex flex-col items-center gap-8' });
    const head = kit$1.h('div', { class: 'text-center' }, kit$1.h('p', { class: 'text-6xl font-semibold tracking-tight text-neutral-900 tabular-nums dark:text-white' }, figure.el, kit$1.h('span', { class: 'ml-1.5 text-2xl font-medium text-neutral-500' }, 'km')), caption);
    const query = matchMedia('(max-width: 359px)');
    let tabs$1 = null;
    const build = () => {
        tabs$1?.destroy();
        tabs$1?.el.remove();
        tabs$1 = tabs.glassTabs({
            ariaLabel: 'Range',
            size: query.matches ? 'sm' : 'lg',
            value: range,
            onValueChange: (v) => {
                range = v;
                figure.set(distance[range]);
                caption.textContent = `Distance this ${range}`;
            },
            options: [
                { value: 'day', label: 'Day' },
                { value: 'week', label: 'Week' },
                { value: 'month', label: 'Month' },
                { value: 'year', label: 'Year' },
            ],
        });
        stage.append(tabs$1.el);
    };
    stage.append(head);
    build();
    query.addEventListener('change', build);
    k.on(() => {
        query.removeEventListener('change', build);
        tabs$1?.destroy();
    });
    return k.done(stage);
}
// Icons next to the labels, at a larger size.
function tabsIcons() {
    const layouts = {
        list: { blocks: 4, columns: 'grid-cols-1', block: 'h-6' },
        grid: { blocks: 6, columns: 'grid-cols-3', block: 'h-14' },
        rows: { blocks: 2, columns: 'grid-cols-1', block: 'h-14' },
    };
    const k = bag();
    const blocksOf = (layout) => {
        const { blocks, columns, block } = layouts[layout];
        return kit$1.h('div', { 'aria-hidden': 'true', class: `grid h-[120px] w-72 content-start gap-2 ${columns}` }, ...Array.from({ length: blocks }, () => kit$1.h('span', { class: `rounded-lg bg-black/10 dark:bg-white/10 ${block}` })));
    };
    let current = blocksOf('grid');
    const tabs$1 = k.keep(tabs.glassTabs({
        ariaLabel: 'Layout',
        size: 'lg',
        value: 'grid',
        onValueChange: (v) => {
            const next = blocksOf(v);
            current.replaceWith(next);
            current = next;
        },
        options: [
            { value: 'list', label: 'List', icon: icon$2('list') },
            { value: 'grid', label: 'Grid', icon: icon$2('layoutgrid') },
            { value: 'rows', label: 'Rows', icon: icon$2('rows3') },
        ],
    }));
    return k.done(kit$1.h('div', { class: 'flex flex-col items-center gap-8' }, current, tabs$1.el));
}
// `orientation="vertical"` stacks the options and drags the lens up and down. The labels and the
// card beside them speak the page's language.
function tabsVertical() {
    const tools = {
        select: { title: ['Select', 'Seç'], hint: ['Move, align and resize layers', 'Katmanları taşı, hizala, boyutlandır'] },
        crop: { title: ['Crop', 'Kırp'], hint: ['Trim frame to 16:9 or 4:5', 'Kareyi 16:9 ya da 4:5 olarak kırp'] },
        text: { title: ['Type', 'Yazı'], hint: ['Add heading or caption text', 'Başlık ya da alt yazı ekle'] },
        layers: { title: ['Layers', 'Katmanlar'], hint: ['Group, mask and reorder', 'Grupla, maskele, yeniden sırala'] },
    };
    const k = bag();
    const title = kit$1.h('p', { class: 'text-sm font-semibold text-neutral-900 dark:text-white' });
    const hint = kit$1.h('p', { class: 'mt-1 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400' });
    const show = (tool) => {
        title.replaceChildren(say(tools[tool].title[0], tools[tool].title[1]));
        hint.replaceChildren(say(tools[tool].hint[0], tools[tool].hint[1]));
    };
    show('select');
    const label = (tool) => say(tools[tool].title[0], tools[tool].title[1]);
    const tabs$1 = k.keep(tabs.glassTabs({
        ariaLabel: 'Tools',
        orientation: 'vertical',
        size: 'lg',
        value: 'select',
        onValueChange: (v) => show(v),
        options: [
            { value: 'select', label: label('select'), icon: icon$2('cursor01') },
            { value: 'crop', label: label('crop'), icon: icon$2('crop') },
            { value: 'text', label: label('text'), icon: icon$2('text') },
            { value: 'layers', label: label('layers'), icon: icon$2('layers01') },
        ],
    }));
    return k.done(kit$1.h('div', { class: 'flex items-center gap-8' }, tabs$1.el, kit$1.h('div', { class: 'w-44 rounded-2xl bg-black/[0.04] p-4 dark:bg-white/[0.06]' }, title, hint)));
}

// The docs demos of GlassCard and of the controls (docs/demos/glass-card-*.tsx, range-slider*.tsx,
// switch*.tsx, checkbox*.tsx), built with the plain-DOM ports.
// MIT — https://github.com/bilalgursen/liquid-glass
const card = (k, own, ...kids) => {
    const c = k.keep(card$1.glassCard({ className: kit$1.tw(own) }));
    c.el.append(...kids.filter((n) => !!n));
    return c.el;
};
const liveCard = (k, own, ...kids) => {
    const c = k.keep(card$1.glassCard({ live: true, className: kit$1.tw(own) }));
    c.el.append(...kids);
    return c.el;
};
// Two rows of colour slide behind two cards, and the rims bend them as they pass. The rows move,
// so the cards are `live`: they repaint what is behind them every frame.
function cardBasic() {
    const colours = ['#0a84ff', '#ff6b3d', '#30d158', '#ff375f', '#ffd60a', '#bf5af2'];
    const row = (shift, seconds, reverse = false) => {
        const pills = [...colours, ...colours].map((_, i) => colours[(i + shift) % colours.length]);
        // Two identical halves slide by exactly one half, on the kit's own marquee.
        const el = kit$1.h('div', { 'data-glass-marquee': '', class: 'flex w-max', style: { '--glass-marquee-duration': `${seconds}s`, animationDirection: reverse ? 'reverse' : undefined } }, ...[0, 1].map(() => kit$1.h('div', { class: 'flex gap-3 pr-3' }, ...pills.map((colour) => kit$1.h('span', { class: 'h-12 w-24 shrink-0 rounded-full', style: { background: colour } })))));
        return el;
    };
    // The rows fade in at both sides through a mask: an SVG ramp, clear at the edges, solid from 10% in.
    const FADE = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 1" preserveAspectRatio="none"><linearGradient id="f"><stop offset="0" stop-opacity="0"/><stop offset=".1"/><stop offset=".9"/><stop offset="1" stop-opacity="0"/></linearGradient><rect width="100" height="1" fill="url(#f)"/></svg>')}")`;
    const rows = kit$1.h('div', { 'aria-hidden': 'true', class: 'absolute inset-0 flex flex-col justify-center gap-3 overflow-hidden' }, row(0, 40), row(3, 48, true));
    kit$1.css(rows, { maskImage: FADE, '-webkit-mask-image': FADE, maskSize: '100% 100%', '-webkit-mask-size': '100% 100%', maskRepeat: 'no-repeat', '-webkit-mask-repeat': 'no-repeat' });
    const today = new Date();
    const events = [
        { title: 'Design review', note: '10:00 · Studio', colour: '#0a84ff' },
        { title: 'Team standup', note: '14:30 · Room 4', colour: '#ff6b3d' },
    ];
    const k = bag();
    // Where the two cards do not fit side by side (a phone), only the first one shows. The rows run
    // from one side of the stage to the other (`data-bleed`: the stage drops its side padding for it).
    return k.done(kit$1.h('div', { 'data-bleed': '', class: '@container relative flex w-full items-center justify-center gap-5 py-14' }, rows, liveCard(k, 'flex size-44 flex-col justify-between p-4', kit$1.h('div', {}, kit$1.h('p', { class: 'flex items-center gap-1 text-[13px] font-semibold' }, 'Istanbul', kit$1.hugeicon('navigation', kit$1.tw('size-2.5 fill-current'))), kit$1.h('p', { class: 'mt-0.5 text-[44px] leading-none font-light tracking-[-0.04em]' }, '16°')), kit$1.h('div', { class: 'text-[12px] leading-snug font-semibold' }, kit$1.hugeicon('cloud', kit$1.tw('mb-1 size-4 fill-current')), kit$1.h('p', {}, 'Cloudy'), kit$1.h('p', { class: 'opacity-60' }, 'H:19° L:15°'))), liveCard(k, 'hidden h-44 w-64 flex-col justify-between p-5 @min-[452px]:flex', kit$1.h('div', { class: 'flex items-baseline justify-between' }, kit$1.h('p', { class: 'text-[14px] font-semibold' }, today.toLocaleDateString(undefined, { weekday: 'long' })), kit$1.h('p', { class: 'text-[34px] leading-none font-semibold tracking-[-0.05em] tabular-nums' }, String(today.getDate()))), kit$1.h('ul', { class: 'flex flex-col gap-2' }, ...events.map((e) => kit$1.h('li', { class: 'flex items-stretch gap-2.5' }, kit$1.h('span', { class: 'w-1 shrink-0 rounded-full', style: { background: e.colour } }), kit$1.h('span', {}, kit$1.h('span', { class: 'block text-[13px] leading-tight font-semibold' }, e.title), kit$1.h('span', { class: 'block text-[11px] font-medium opacity-60' }, e.note))))))));
}
// A home screen of widgets over a still wallpaper: bands of colour and three hard-edged discs.
function cardWidgets() {
    const wallpaper = 'linear-gradient(155deg, #0a84ff 0 24%, #5e5ce6 24% 46%, #bf5af2 46% 66%, #ff375f 66% 84%, #ff9f0a 84%)';
    /** A progress ring in plain CSS: a conic gradient with its middle masked out. */
    const ring = (value, colour) => {
        const hole = 'radial-gradient(farthest-side, transparent calc(100% - 9px), #000 calc(100% - 8px))';
        const el = kit$1.h('span', { role: 'img', 'aria-label': `${Math.round(value * 100)}%`, class: 'block aspect-square rounded-full' });
        kit$1.css(el, { background: `conic-gradient(${colour} ${value * 100}%, color-mix(in srgb, ${colour} 22%, transparent) 0)`, maskImage: hole, '-webkit-mask-image': hole });
        return el;
    };
    const move = { done: 420, goal: 600 };
    const devices = [
        { name: 'Phone', level: 82, icon: 'smartphone' },
        { name: 'Earbuds', level: 64, icon: 'headphones' },
        { name: 'Watch', level: 18, icon: 'smartwatch01' },
    ];
    const track = { title: 'Slow Liquid', artist: 'Glasswork', played: 0.38, elapsed: '1:12', left: '-2:04' };
    const k = bag();
    return k.done(kit$1.h('div', { class: 'relative flex w-full max-w-2xl justify-center overflow-hidden rounded-3xl px-3 py-10 sm:px-5 sm:py-16', style: { background: wallpaper } }, kit$1.h('div', { 'aria-hidden': 'true', class: 'absolute inset-0' }, kit$1.h('span', { class: 'absolute -top-10 left-[8%] size-40 rounded-full bg-[#ffd60a]' }), kit$1.h('span', { class: 'absolute top-[38%] right-[6%] size-56 rounded-full bg-[#30d158]' }), kit$1.h('span', { class: 'absolute -bottom-16 left-[22%] size-48 rounded-full bg-white' })), kit$1.h('div', { class: 'relative grid w-full max-w-[316px] grid-cols-2 gap-3 sm:max-w-[372px] sm:gap-5' }, 
    // Activity: one ring, one number.
    card(k, 'flex aspect-square flex-col justify-between p-3 sm:p-4', kit$1.h('span', { class: 'relative w-12 sm:w-[72px]' }, ring(move.done / move.goal, '#ff375f'), kit$1.hugeicon('flame', kit$1.tw('absolute inset-0 m-auto size-4 fill-current text-[#ff375f] sm:size-5'))), kit$1.h('div', {}, kit$1.h('p', { class: 'text-[20px] leading-none font-semibold tracking-[-0.03em] tabular-nums sm:text-[26px]' }, String(move.done), kit$1.h('span', { class: 'opacity-50' }, `/${move.goal}`)), kit$1.h('p', { class: 'mt-1 text-[10px] font-semibold tracking-wide whitespace-nowrap text-[#ff375f] uppercase sm:text-[11px]' }, 'Move · kcal'))), 
    // Batteries: a level for each device.
    card(k, 'flex aspect-square flex-col justify-between p-3 sm:p-4', ...devices.map(({ name, level, icon }) => kit$1.h('div', {}, kit$1.h('p', { class: 'flex items-center gap-1 text-[11px] leading-none font-semibold sm:gap-1.5 sm:text-[12px]' }, kit$1.hugeicon(icon, kit$1.tw('size-3.5 shrink-0')), kit$1.h('span', { class: 'flex-1' }, name), kit$1.h('span', { class: 'tabular-nums opacity-60' }, `${level}%`)), kit$1.h('span', { class: 'mt-1.5 block h-1 overflow-hidden rounded-full bg-current/15' }, kit$1.h('span', { class: 'block h-full rounded-full', style: { width: `${level}%`, background: level > 20 ? '#30d158' : '#ff375f' } }))))), 
    // Now playing: the cover, the track, and how far in.
    card(k, 'col-span-2 flex items-center gap-3.5 p-3.5 sm:gap-5 sm:p-5', kit$1.h('span', {
        'aria-hidden': 'true',
        class: 'size-[72px] shrink-0 rounded-2xl sm:size-[104px]',
        style: { background: 'radial-gradient(circle at 30% 30%, #ffd60a 0 22%, transparent 23%), linear-gradient(135deg, #ff375f, #5e5ce6)' },
    }), kit$1.h('div', { class: 'min-w-0 flex-1' }, kit$1.h('p', { class: 'text-[11px] font-semibold tracking-wide uppercase opacity-60' }, 'Now playing'), kit$1.h('p', { class: 'mt-1 truncate text-[17px] leading-tight font-semibold tracking-[-0.01em]' }, track.title), kit$1.h('p', { class: 'truncate text-[13px] font-medium opacity-60' }, track.artist), kit$1.h('span', { class: 'mt-3 block h-1 overflow-hidden rounded-full bg-current/15' }, kit$1.h('span', { class: 'block h-full rounded-full bg-current', style: { width: `${track.played * 100}%` } })), kit$1.h('p', { class: 'mt-1.5 flex justify-between text-[11px] font-medium tabular-nums opacity-60' }, kit$1.h('span', {}, track.elapsed), kit$1.h('span', {}, track.left)))))));
}
function slider() {
    const k = bag();
    const s = k.keep(widgets_glassSlider.glassRangeSlider({ label: 'Brightness', value: 40, startIcon: 'moon', endIcon: 'sun' }));
    return k.done(kit$1.h('div', { class: 'w-full max-w-sm' }, s.el));
}
// `color` is the filled part of the track. Without it the slider is the kit's blue.
function sliderColors() {
    const k = bag();
    const rows = [
        ['Blue', undefined, 30],
        ['Green', '#34c759', 45],
        ['Orange', '#ff9500', 60],
        ['Pink', '#ff2d55', 75],
    ];
    return k.done(kit$1.h('div', { class: 'flex w-full max-w-sm flex-col gap-8' }, ...rows.map(([label, color, value]) => k.keep(widgets_glassSlider.glassRangeSlider({ label, color, value })).el)));
}
function switchBasic() {
    const k = bag();
    return k.done(k.keep(widgets_glassSwitch.glassSwitch({ label: 'Notifications', description: 'Banners and sounds', checked: true })).el);
}
// `color` is the track while on. Without it the switch is the kit's blue.
function switchColors() {
    const k = bag();
    const rows = [
        ['Blue', undefined],
        ['Green', '#34c759'],
        ['Orange', '#ff9500'],
        ['Pink', '#ff2d55'],
    ];
    return k.done(kit$1.h('div', { class: 'flex flex-col gap-5' }, ...rows.map(([label, color]) => k.keep(widgets_glassSwitch.glassSwitch({ label, color, checked: true })).el)));
}
function checkboxBasic() {
    const k = bag();
    return k.done(kit$1.h('div', { class: 'flex flex-col gap-4' }, k.keep(widgets_glassCheckbox.glassCheckbox({ label: 'Remember this device', checked: true })).el, k.keep(widgets_glassCheckbox.glassCheckbox({ label: 'Circle', shape: 'circle', checked: false })).el));
}
// `color` is the box while checked. Without it the checkbox is the kit's blue.
function checkboxColors() {
    const k = bag();
    const rows = [
        ['Blue', undefined],
        ['Green', '#34c759'],
        ['Orange', '#ff9500'],
        ['Pink', '#ff2d55'],
    ];
    return k.done(kit$1.h('div', { class: 'flex flex-col gap-5' }, ...rows.map(([label, color]) => k.keep(widgets_glassCheckbox.glassCheckbox({ label, color })).el)));
}

// The docs demos of GlassSelect, GlassDropdownMenu, GlassMenu and GlassPopover
// (docs/demos/glass-select-*.tsx, glass-dropdown-menu-*.tsx, glass-menu-*.tsx, glass-popover-*.tsx),
// built with the plain-DOM ports. Classes and copy are the demos' own.
// MIT — https://github.com/bilalgursen/liquid-glass
const icon$1 = (name) => kit$1.hugeicon(name);
const stage$1 = (height, ...kids) => kit$1.h('div', { class: `relative isolate flex ${height} w-full max-w-xl items-center justify-center` }, ...kids);
/** A menu whose list waits beside its trigger, put there once the trigger is in the page. */
function menu(k, o) {
    const m = k.keep(widgets_glassMenu.glassMenu(o));
    k.later(() => {
        if (m.trigger.parentNode && !m.content.parentNode)
            m.trigger.after(m.content);
    });
    k.on(() => m.content.remove());
    return m;
}
// Open it: the list swells out of the whole button, a neck stretches between them and snaps,
// and the options arrive one by one. The grid sits 14px below the middle, under the button.
function selectBasic() {
    const k = bag();
    const s = k.keep(widgets_glassSelect.glassSelect({
        label: 'Delivery',
        placeholder: 'Choose a speed',
        options: [
            { value: 'standard', label: 'Standard' },
            { value: 'express', label: 'Express' },
            { value: 'same-day', label: 'Same day' },
            { value: 'pickup', label: 'Pickup (closed today)', disabled: true },
        ],
    }));
    const grid = kit$1.demoGrid(13, 7);
    grid.classList.remove('mo:top-1/2');
    grid.classList.add('mo:top-[calc(50%+14px)]');
    return k.done(stage$1('h-96', grid, s.el));
}
const FILE_ACTIONS = [
    { kind: 'item', label: [icon$1('pencil'), 'Rename'] },
    { kind: 'item', label: [icon$1('copy'), 'Duplicate'] },
    { kind: 'item', label: [icon$1('share08'), 'Share'] },
    { kind: 'separator' },
    { kind: 'item', destructive: true, label: [icon$1('delete02'), 'Delete'] },
];
const chevron = () => {
    const c = icon$1('chevrondown');
    c.classList.add('mo:opacity-60');
    return c;
};
// Open it: the button itself unfolds into the menu, which settles around it.
function dropdownBasic() {
    const k = bag();
    const m = menu(k, { kind: 'dropdown', over: 'center', label: ['Options', chevron()], triggerClass: 'h-12 px-6 text-[15px]', nodes: FILE_ACTIONS });
    return k.done(stage$1('h-96', kit$1.demoGrid(13, 7), m.trigger));
}
// Without `over`: the list swells out of the whole button, a neck stretches between them and snaps.
function dropdownStretch() {
    const k = bag();
    const m = menu(k, { kind: 'dropdown', label: ['Actions', chevron()], triggerClass: 'h-12 px-6 text-[15px]', nodes: FILE_ACTIONS });
    return k.done(stage$1('h-96', kit$1.demoGrid(13, 7), m.trigger));
}
// The actions of a message: nested groups, the outer one only spacing them. The three dots stand
// apart and unfold into a menu that settles around them. On a phone the labels step aside.
function dropdownGroup() {
    const k = bag();
    const labelled = (name, word) => ({ kind: 'item', class: '@max-[440px]:px-0', content: [icon$1(name), kit$1.h('span', { class: '@max-[440px]:sr-only' }, word)] });
    const g = k.keep(widgets_glassButtonGroup.glassButtonGroup({
        label: 'Message',
        children: [
            { kind: 'group', class: 'bg-neutral-900 text-white', children: [{ kind: 'item', label: 'Back', class: 'px-0', content: [icon$1('arrowleft02')] }] },
            { kind: 'group', children: [labelled('archive', 'Archive'), labelled('flag02', 'Report')] },
            { kind: 'group', material: 'clear', children: [labelled('clock01', 'Snooze')] },
            {
                kind: 'group',
                children: [{ kind: 'item', label: 'More', class: 'px-0', menu: true, content: [icon$1('ellipsis')] }],
                menu: {
                    kind: 'dropdown',
                    over: 'center',
                    nodes: [
                        { kind: 'item', label: [icon$1('mailopen'), 'Mark as read'] },
                        { kind: 'item', label: [icon$1('tag01'), 'Add label'] },
                        { kind: 'item', label: [icon$1('belloff'), 'Mute thread'] },
                        { kind: 'separator' },
                        { kind: 'item', destructive: true, label: [icon$1('delete02'), 'Delete'] },
                    ],
                },
            },
        ],
    }));
    k.later(g.place);
    return k.done(kit$1.h('div', { class: '@container relative isolate flex h-72 w-full max-w-xl items-center justify-center' }, kit$1.demoGrid(13, 7), g.el));
}
// Press the three dots: the round button's own glass pours down into the menu and the dots go.
function menuBasic() {
    const k = bag();
    const m = menu(k, {
        label: [icon$1('ellipsis')],
        triggerAttrs: { 'aria-label': 'More' },
        triggerClass: 'w-12 px-0',
        align: 'center',
        nodes: [
            { kind: 'item', label: [icon$1('heart'), 'Save to library'] },
            { kind: 'item', label: [icon$1('share08'), 'Share'] },
            { kind: 'item', label: [icon$1('download01'), 'Download'] },
            { kind: 'sub', label: [icon$1('folderinput'), 'Move to'], children: [{ kind: 'item', label: ['Favourites'] }, { kind: 'item', label: ['Archive'] }, { kind: 'item', label: ['New folder…'] }] },
            { kind: 'separator' },
            { kind: 'item', destructive: true, label: [icon$1('delete02'), 'Delete'] },
        ],
    });
    return k.done(stage$1('h-[26rem]', kit$1.demoGrid(13, 9), m.trigger));
}
// Four buttons, four sides: the edge that faces the menu runs ahead, the rest of the outline follows.
function menuSides() {
    const k = bag();
    const sides = [
        { side: 'top', label: 'Open above', icon: 'arrowup02', place: 'col-start-2 row-start-1' },
        { side: 'left', label: 'Open to the left', icon: 'arrowleft02', place: 'col-start-1 row-start-2' },
        { side: 'right', label: 'Open to the right', icon: 'arrowright02', place: 'col-start-3 row-start-2' },
        { side: 'bottom', label: 'Open below', icon: 'arrowdown02', place: 'col-start-2 row-start-3' },
    ];
    const cells = sides.map(({ side, label, icon: name, place }) => {
        const m = menu(k, {
            label: [icon$1(name)],
            triggerAttrs: { 'aria-label': label },
            triggerClass: 'w-12 px-0',
            side,
            align: 'center',
            nodes: [{ kind: 'item', label: ['Rename'] }, { kind: 'item', label: ['Duplicate'] }, { kind: 'item', label: ['Archive'] }],
        });
        return kit$1.h('div', { class: place }, m.trigger);
    });
    return k.done(stage$1('h-[34rem]', kit$1.demoGrid(13, 11), kit$1.h('div', { class: 'grid grid-cols-3 grid-rows-3 gap-2' }, ...cells)));
}
// A view menu: options that stay on, one choice among a few, a label over each group and a
// shortcut at the end of an action. Checking an option keeps the menu open; the action closes it.
function menuOptions() {
    const k = bag();
    const mac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);
    const m = menu(k, {
        label: [icon$1('slidershorizontal'), 'View'],
        align: 'center',
        contentClass: 'mo:min-w-56',
        nodes: [
            { kind: 'group', label: 'Show', children: [{ kind: 'checkbox', value: 'sidebar', checked: true, label: ['Sidebar'] }, { kind: 'checkbox', value: 'preview', checked: false, label: ['Preview'] }] },
            { kind: 'separator' },
            {
                kind: 'group',
                label: 'Sort by',
                children: [
                    {
                        kind: 'radio',
                        name: 'sort',
                        value: 'name',
                        items: [
                            { value: 'name', label: ['Name'] },
                            { value: 'date', label: ['Date modified'] },
                            { value: 'size', label: ['Size'] },
                        ],
                    },
                ],
            },
            { kind: 'separator' },
            { kind: 'item', label: ['Refresh'], shortcut: mac ? 'Meta+R' : 'Control+R', shortcutText: mac ? '⌘R' : 'Ctrl+R' },
        ],
    });
    return k.done(stage$1('h-[32rem]', kit$1.demoGrid(13, 11), m.trigger));
}
// Press it: the button lets go of its label and unfolds, right where it is, into the popover.
// Pick a time and it folds back into the button, which now says the time.
function popoverBasic() {
    const k = bag();
    const times = [
        { label: 'In an hour', icon: 'alarmclock' },
        { label: 'Tonight at 8', icon: 'moon' },
        { label: 'Tomorrow morning', icon: 'sunrise' },
    ];
    const picks = times.map((t) => widgets_glassPopover.popoverClose({ className: 'mo:justify-start mo:px-4', children: [icon$1(t.icon), t.label], onClick: () => p.setLabel([icon$1('alarmclock'), t.label]) }));
    const p = k.keep(widgets_glassPopover.glassPopover({
        label: [icon$1('alarmclock'), 'Remind me'],
        children: [widgets_glassPopover.popoverTitle('Remind me'), widgets_glassPopover.popoverDescription('We will send one notification, then leave you alone.'), kit$1.h('div', { class: 'flex flex-col gap-1.5' }, ...picks)],
    }));
    k.later(() => {
        if (p.trigger.parentNode && !p.content.parentNode)
            p.trigger.after(p.content);
    });
    k.on(() => p.content.remove());
    return k.done(stage$1('h-[30rem]', kit$1.demoGrid(13, 7), p.trigger));
}

// The docs demos of GlassSearch and GlassInput (docs/demos/glass-search-basic.tsx,
// glass-input-basic.tsx), built with the plain-DOM ports. Classes and copy are the demos' own.
// MIT — https://github.com/bilalgursen/liquid-glass
const FILES = ['Friday khutbah notes.md', 'Hajj checklist.pdf', 'Nawawi forty hadith.pdf', 'Ramadan plan.md', 'Sirah reading list.md', 'Zakat sheet.xlsx'];
/** The demo's four layers; Files answers half a second later. */
function searchLayers() {
    return [
        {
            value: 'apps',
            label: 'Apps',
            icon: kit$1.hugeicon('layoutgrid'),
            items: [
                { value: 'calendar', label: 'Calendar', keywords: ['hijri'] },
                { value: 'maps', label: 'Maps' },
                { value: 'notes', label: 'Notes' },
                { value: 'prayer-times', label: 'Prayer times', keywords: ['salah', 'adhan'] },
                { value: 'qibla', label: 'Qibla', keywords: ['compass', 'kaaba'] },
                { value: 'quran', label: 'Quran', keywords: ['mushaf'] },
            ],
        },
        {
            value: 'files',
            label: 'Files',
            icon: kit$1.hugeicon('folder01'),
            search: (query, signal) => new Promise((resolve) => {
                const id = setTimeout(() => resolve(FILES.filter((name) => name.toLowerCase().includes(query.toLowerCase())).map((name) => ({ value: name, label: name, description: 'Documents' }))), 500);
                signal.addEventListener('abort', () => clearTimeout(id));
            }),
        },
        {
            value: 'people',
            label: 'People',
            icon: kit$1.hugeicon('users'),
            items: [
                { value: 'bilal', label: 'Bilal ibn Rabah', description: 'The first muezzin' },
                { value: 'muadh', label: 'Muadh ibn Jabal', description: 'Teacher of Yemen' },
                { value: 'musab', label: 'Musab ibn Umayr', description: 'Envoy to Medina' },
                { value: 'umar', label: 'Umar ibn al-Khattab', description: 'Al-Faruq' },
            ],
        },
        {
            value: 'actions',
            label: 'Actions',
            icon: kit$1.hugeicon('zap'),
            items: [
                { value: 'new-note', label: 'New note', keywords: ['create', 'write'] },
                { value: 'sadaqah', label: 'Give sadaqah', keywords: ['charity', 'donate'] },
                { value: 'mute', label: 'Mute for prayer', keywords: ['silence', 'quiet'] },
                { value: 'night', label: 'Night mode', keywords: ['dark'] },
            ],
        },
    ];
}
// Click the field and wait: its layers bud off the end as droplets. Type "n" and they melt back in,
// the best match completes the text and the field grows down into the results. Choose a result
// and the field empties, its placeholder saying what you opened.
function searchBasic() {
    const k = bag();
    const s = k.keep(widgets_glassSearch.glassSearch({
        label: 'Search',
        placeholder: 'Search',
        layers: searchLayers(),
        limit: 3,
        className: 'w-full max-w-md',
        onAction: (item) => s.setPlaceholder(`Opened ${item.label}. Search again`),
    }));
    return k.done(kit$1.h('div', { class: 'relative isolate flex h-[30rem] w-full max-w-xl items-center justify-center' }, kit$1.demoGrid(13, 7), s.el));
}
// Press Subscribe with the field empty, or with "hollis": the Field shakes and the message rises in
// under it, then goes up and out two seconds later. On a phone the button goes under the field and
// moves down out of the message's way while it shows.
function inputBasic() {
    const k = bag();
    const id = `lg-demo-input-${Math.random().toString(36).slice(2, 8)}`;
    let subscribed = false;
    const button = k.keep(button$1.glassButton({ label: 'Subscribe', type: 'submit', size: 'lg', material: 'tinted', className: kit$1.tw('bg-[#007AFF] text-white dark:bg-[#0A84FF]') }));
    const field = k.keep(input.glassInput({
        size: 'lg',
        clearable: false,
        start: kit$1.hugeicon('mail01'),
        className: 'w-full',
        attrs: { id, name: 'email', type: 'email', required: true, autocomplete: 'email', placeholder: 'you@example.com' },
        onValueChange: () => {
            if (!subscribed)
                return;
            subscribed = false;
            button.setLabel('Subscribe');
        },
    }));
    const input$1 = field.input;
    const slot = kit$1.h('div', { class: 'max-sm:self-center transition-transform duration-[250ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none' }, button.el);
    // Which message's pill is showing: the button makes room while either is.
    const showing = new Set();
    let room = false;
    const shown = (key) => (on) => {
        if (on)
            showing.add(key);
        else
            showing.delete(key);
        if (showing.size > 0 === room)
            return;
        room = showing.size > 0;
        slot.classList.toggle(kit$1.tw('max-sm:translate-y-11'), room);
        kit$1.followGlass(slot);
    };
    const missing = k.keep(input.glassInputError({ onShownChange: shown('missing') }));
    const mismatch = k.keep(input.glassInputError({ onShownChange: shown('mismatch') }));
    // UI SDK's Field: the label above and the messages below are placed off its edges.
    const box = kit$1.h('div', { 'data-slot': 'field', class: 'relative' }, kit$1.h('label', { for: id, class: 'absolute bottom-full mb-2 px-4 text-sm font-medium text-neutral-900 dark:text-white' }, 'Email'), field.el, kit$1.h('div', { id: `${id}-m`, class: 'absolute inset-x-0 top-full mt-2' }, missing.el, mismatch.el));
    input$1.setAttribute('aria-describedby', `${id}-m`);
    const form = kit$1.h('form', { novalidate: '', class: 'flex w-full max-w-md flex-col gap-2 sm:flex-row sm:items-center' }, kit$1.h('div', { class: 'relative min-w-0 sm:flex-1' }, kit$1.demoGrid(13, 7), box), slot);
    let born = -Infinity;
    const failed = (ev) => {
        ev?.preventDefault();
        if (performance.now() - born < 100)
            return;
        born = performance.now();
        input$1.setAttribute('aria-invalid', 'true');
        box.setAttribute('data-invalid', '');
        if (input$1.validity.valueMissing) {
            mismatch.hide();
            missing.show('Enter your email address.');
        }
        else {
            missing.hide();
            mismatch.show('Enter a valid email address.');
        }
    };
    const onInput = () => {
        if (input$1.getAttribute('aria-invalid') && input$1.validity.valid) {
            input$1.removeAttribute('aria-invalid');
            box.removeAttribute('data-invalid');
        }
    };
    const onSubmit = (e) => {
        e.preventDefault();
        if (!input$1.checkValidity())
            return input$1.focus();
        input$1.removeAttribute('aria-invalid');
        box.removeAttribute('data-invalid');
        missing.hide();
        mismatch.hide();
        subscribed = true;
        button.setLabel('Subscribed');
    };
    input$1.addEventListener('invalid', failed);
    input$1.addEventListener('input', onInput);
    form.addEventListener('submit', onSubmit);
    k.on(() => {
        input$1.removeEventListener('invalid', failed);
        input$1.removeEventListener('input', onInput);
        form.removeEventListener('submit', onSubmit);
    });
    return k.done(kit$1.h('div', { class: 'relative isolate flex h-[24rem] w-full max-w-xl items-center justify-center' }, form));
}

// The docs demos of GlassDialog (docs/demos/glass-dialog-*.tsx), built with the plain-DOM ports.
// Classes and copy are the demos' own.
// MIT — https://github.com/bilalgursen/liquid-glass
const icon = (name) => kit$1.hugeicon(name);
const stage = () => kit$1.h('div', { class: 'relative isolate flex h-[22rem] w-full max-w-xl items-center justify-center' }, kit$1.demoGrid(13, 7));
/** A large glass button with an icon before its label. */
const big = (label, name, onPress) => button$1.glassButton({ label, size: 'lg', icon: icon(name), iconPosition: 'start', onPress });
/** The demo's one button, swapped for another as the answer comes in (as React renders one or the other). */
function slot(host) {
    let now = null;
    return {
        show(next) {
            if (now) {
                now.el.replaceWith(next.el);
                now.destroy();
            }
            else
                host.append(next.el);
            now = next;
        },
        get el() {
            return now?.el ?? null;
        },
        destroy() {
            now?.destroy();
            now = null;
        },
    };
}
// Press it: the page dims and a pane of glass rises in the middle of the screen. Focus lands in
// the field with the name selected; Enter saves, and Escape, Cancel or a press outside closes it.
function dialogBasic() {
    const k = bag();
    const el = stage();
    let name = 'Spring launch';
    const trigger = k.keep(big(name, 'pencil'));
    el.append(trigger.el);
    const d = k.keep(widgets_glassDialog.glassDialog());
    const input = kit$1.h('input', { name: 'name', 'aria-label': 'Board name', required: true, autocomplete: 'off', class: '-mx-2 h-12 rounded-full bg-current/8 px-5 outline-none placeholder:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3291FF]' });
    // A form with method="dialog" closes the dialog when it is submitted, and only if it is valid.
    const form = kit$1.h('form', { method: 'dialog', class: 'flex flex-col gap-4' }, input, widgets_glassDialog.dialogFooter([widgets_glassDialog.dialogClose({ children: 'Cancel' }), widgets_glassDialog.dialogClose({ type: 'submit', variant: 'solid', children: 'Save' })]));
    form.addEventListener('submit', () => {
        name = input.value.trim();
        trigger.setLabel(name);
    });
    d.pane.append(widgets_glassDialog.dialogTitle('Rename Board'), widgets_glassDialog.dialogDescription('Everyone on the team will see the new name.'), form);
    // The field shows the current name each time it opens.
    const fill = () => (input.value = name);
    trigger.el.addEventListener('click', fill, { capture: true });
    k.on(d.trigger(trigger.el));
    d.mount(trigger.el);
    return k.done(el);
}
// Three answers, so they stack: Save on top, Cancel at the bottom, and between them the one that
// throws the changes away, in red. The answer comes back as the dialog's `returnValue`.
function dialogStack() {
    const k = bag();
    const el = stage();
    const said = { save: 'Saved and closed', discard: 'Closed without saving' };
    const one = slot(el);
    k.keep(one);
    const d = k.keep(widgets_glassDialog.glassDialog({ alert: true }));
    const ask = async () => {
        const { returnValue } = await d.open(one.el);
        if (returnValue === 'save' || returnValue === 'discard')
            answered(returnValue);
    };
    const asking = () => one.show(big('Close Draft', 'cancel01', () => void ask()));
    const answered = (v) => one.show(big(said[v], 'fileedit', asking));
    asking();
    d.pane.append(widgets_glassDialog.dialogTitle('Save the changes to “Spring launch”?'), widgets_glassDialog.dialogDescription('If you don’t, they will be lost.'), widgets_glassDialog.dialogFooter([widgets_glassDialog.dialogClose({ children: 'Cancel' }), widgets_glassDialog.dialogClose({ variant: 'destructive', value: 'discard', children: 'Don’t Save' }), widgets_glassDialog.dialogClose({ variant: 'solid', value: 'save', children: 'Save' })]));
    d.mount(el, true);
    return k.done(el);
}
// A question that must be answered before anything is deleted: a press outside does not close it,
// and focus starts on Cancel. Once "Don’t ask again" is ticked, the next press empties the trash at once.
function dialogAlert() {
    const k = bag();
    const el = stage();
    const one = slot(el);
    k.keep(one);
    const d = k.keep(widgets_glassDialog.glassDialog({ alert: true }));
    let suppress = false;
    let asking = true;
    const box = k.keep(widgets_glassCheckbox.glassCheckbox({ label: 'Don’t ask again', size: 'sm', checked: false, onChange: (v) => (suppress = v) }));
    const emptyNow = async () => {
        if (asking) {
            const { returnValue } = await d.open(one.el);
            if (returnValue !== 'confirm')
                return;
        }
        emptied();
        if (suppress)
            asking = false;
    };
    const full = () => one.show(big('Empty Trash', 'delete02', () => void emptyNow()));
    const emptied = () => one.show(big('Put them back', 'rotateccw', full));
    full();
    d.pane.append(widgets_glassDialog.dialogIcon(icon('delete02')), widgets_glassDialog.dialogTitle('Empty the trash?'), widgets_glassDialog.dialogDescription('Three boards will be deleted for good. You can’t undo this.'), 
    // The box sits on the label's line and close to it: 2 px down, 8 px from the words.
    kit$1.h('div', { class: 'flex [&>div]:gap-2 [&_[role=checkbox]]:translate-y-0.5' }, box.el), widgets_glassDialog.dialogFooter([widgets_glassDialog.dialogClose({ children: 'Cancel' }), widgets_glassDialog.dialogClose({ variant: 'solid', value: 'confirm', children: 'Empty Trash' })]));
    d.mount(el, true);
    return k.done(el);
}
// An album in a frame of its own, as an app preview would be: the dialog and its dim stay inside
// the frame, and the page around it stays usable. The pane's rim bends the photos it covers.
function dialogInline() {
    const k = bag();
    const photos = ['#0a84ff', '#ff6b3d', '#ffd60a', '#30d158', '#bf5af2', '#ff375f', '#64d2ff', '#ff9f0a'];
    const el = kit$1.h('div', { class: 'relative isolate flex h-[26rem] w-full max-w-xl items-end justify-center overflow-clip rounded-[28px] bg-white pb-8 text-neutral-900 dark:bg-neutral-900 dark:text-white' }, kit$1.h('div', { 'aria-hidden': 'true', class: 'absolute inset-0 -z-10 flex flex-col p-5' }, kit$1.h('div', { class: 'flex items-baseline justify-between px-1 pb-4' }, kit$1.h('span', { class: 'text-lg font-semibold tracking-tight' }, 'Lisbon, May'), kit$1.h('span', { class: 'text-sm opacity-60' }, '8 photos')), kit$1.h('div', { class: 'grid flex-1 grid-cols-4 gap-3' }, ...photos.map((colour) => kit$1.h('span', { class: 'rounded-2xl', style: { background: colour } })))));
    const trigger = k.keep(big('Share album', 'link02'));
    el.append(trigger.el);
    const d = k.keep(widgets_glassDialog.glassDialog({ modal: 'trap-focus', inline: true }));
    d.pane.append(widgets_glassDialog.dialogTitle('Share This Album'), widgets_glassDialog.dialogDescription('Anyone with the link can see all 8 photos. You can turn it off at any time.'), widgets_glassDialog.dialogFooter([widgets_glassDialog.dialogClose({ children: 'Not Now' }), widgets_glassDialog.dialogClose({ variant: 'solid', children: 'Copy Link', onClick: () => trigger.setLabel('Link copied') })]));
    k.on(d.trigger(trigger.el));
    d.mount(trigger.el);
    return k.done(el);
}

/** A docs demo that one of the kit's own elements already draws: the element and its attributes. */
function element(define, tag, attrs = {}) {
    return () => {
        define(tag);
        const el = document.createElement(tag);
        for (const [k, v] of Object.entries(attrs))
            el.setAttribute(k, v);
        return { el, destroy: () => { } };
    };
}
/**
 * Every demo of Liquid Glass UI's documentation (liquidglass.onemorethink.dev/docs), by the name of its file
 * there without the `glass-` prefix. The demos are the originals (MIT, github.com/bilalgursen/liquid-glass),
 * rebuilt with this kit's plain-DOM ports: the same classes, copy and behaviour.
 */
const GLASS_DEMOS = {
    'button-clear': buttonClear,
    'button-props': buttonProps,
    'button-tinted': buttonTinted,
    'button-link': buttonLink,
    'button-scrim': buttonScrim,
    'button-corners': buttonCorners,
    'button-pull': buttonPull,
    'action-button-basic': actionBasic,
    'action-button-reset': actionReset,
    'sweep-basic': /*#__PURE__*/ element(widgets_glassSweep.defineGlassSweep, 'usa-glass-sweep', { demo: 'pay' }),
    'sweep-options': /*#__PURE__*/ element(widgets_glassSweep.defineGlassSweep, 'usa-glass-sweep', { demo: 'options' }),
    'tabs-basic': tabsBasic,
    'tabs-icons': tabsIcons,
    'tabs-vertical': tabsVertical,
    'badge-basic': badgeBasic,
    'badge-colors': badgeColors,
    'badge-palette': badgePalette,
    'badge-product': badgeProduct,
    'badge-dock': badgeDock,
    'badge-tint': badgeTint,
    'badge-inline': badgeInline,
    'slide-to-confirm-compact': /*#__PURE__*/ element(widgets_glassSlideConfirm.defineGlassSlideConfirm, 'usa-glass-slide-confirm', { demo: 'compact' }),
    'slide-to-confirm-mirror': /*#__PURE__*/ element(widgets_glassSlideConfirm.defineGlassSlideConfirm, 'usa-glass-slide-confirm', { demo: 'alarm' }),
    'card-basic': cardBasic,
    'card-widgets': cardWidgets,
    'range-slider': slider,
    'range-slider-colors': sliderColors,
    switch: switchBasic,
    'switch-colors': switchColors,
    checkbox: checkboxBasic,
    'checkbox-colors': checkboxColors,
    'select-basic': selectBasic,
    'button-group-basic': /*#__PURE__*/ element(widgets_glassButtonGroup.defineGlassButtonGroup, 'usa-glass-button-group', { demo: 'basic' }),
    'button-group-split': /*#__PURE__*/ element(widgets_glassButtonGroup.defineGlassButtonGroup, 'usa-glass-button-group', { demo: 'split' }),
    'button-group-vertical': /*#__PURE__*/ element(widgets_glassButtonGroup.defineGlassButtonGroup, 'usa-glass-button-group', { demo: 'vertical' }),
    'dropdown-menu-basic': dropdownBasic,
    'dropdown-menu-stretch': dropdownStretch,
    'dropdown-menu-group': dropdownGroup,
    'popover-basic': popoverBasic,
    'menu-basic': menuBasic,
    'menu-sides': menuSides,
    'menu-options': menuOptions,
    'search-basic': searchBasic,
    'input-basic': inputBasic,
    'dialog-basic': dialogBasic,
    'dialog-stack': dialogStack,
    'dialog-alert': dialogAlert,
    'dialog-inline': dialogInline,
    'accordion-basic': /*#__PURE__*/ element(widgets_glassAccordion.defineGlassAccordion, 'usa-glass-accordion'),
    'accordion-tiles': /*#__PURE__*/ element(widgets_glassAccordion.defineGlassAccordion, 'usa-glass-accordion', { variant: 'tiles' }),
    'toast-basic': /*#__PURE__*/ element(widgets_glassToaster.defineGlassToaster, 'usa-glass-toaster', { demo: 'basic' }),
    'toast-types': /*#__PURE__*/ element(widgets_glassToaster.defineGlassToaster, 'usa-glass-toaster', { demo: 'types' }),
    'toast-custom': /*#__PURE__*/ element(widgets_glassToaster.defineGlassToaster, 'usa-glass-toaster', { demo: 'custom' }),
    'date-reel-basic': /*#__PURE__*/ element(widgets_glassDateReel.defineGlassDateReel, 'usa-glass-date-reel'),
};
/**
 * Puts one demo of Liquid Glass UI's documentation in `host`, exactly as the docs show it (`menu-sides`; the names are
 * the keys of GLASS_DEMOS). It adds no box of its own: put it where the demo should stand (the docs centre it on a
 * light stage). Returns what takes it away again, or null for a name that is not a demo.
 */
function mountGlassDemo(host, name) {
    const make = GLASS_DEMOS[name];
    if (!make)
        return null;
    kit$1.injectLg();
    const d = make();
    d.el.setAttribute('data-mo-lg', '');
    host.append(d.el);
    d.start?.();
    return () => {
        d.destroy();
        d.el.remove();
    };
}

/**
 * 17.33 liquid glass: shapes of glass that melt into each other.
 *
 * Every body is a rounded rectangle; a group of them is drawn as one surface, their smooth union (a signed distance
 * field with a polynomial smooth minimum of width `k`). Two bodies closer than about `k / 2` grow a bridge, the sides
 * that face each other lean out first, and the bridge thins and snaps as they part, as two drops of liquid do.
 *
 * The outline is traced with marching squares and handed to CSS as `clip-path: path()`, so the glass under it is the
 * page's own backdrop (blur and saturation, as every other glass of the kit), and an SVG over it draws the rim and the
 * shadow along the same outline. Nothing is drawn per frame unless something moves.
 *
 * - `liquidLoops()` / `loopsPath()`: the outline of a group of bodies (pure, testable).
 * - `liquidLayer()`: the surface itself, in a host (absolute) or over the page (fixed, in the top layer).
 * - `liquidTrace()`: a layer that follows elements of a component frame by frame while they move, and draws only the
 *   glass between them (`bridge`), so the elements keep their own refracting glass.
 */
const SVG$1 = 'http://www.w3.org/2000/svg';
let uid$1 = 0;
/** Signed distance from a point to a rounded rectangle (negative inside). */
function sdRoundRect(px, py, b) {
    const hw = b.w / 2;
    const hh = b.h / 2;
    const r = Math.max(0, Math.min(b.r, hw, hh));
    const qx = Math.abs(px - (b.x + hw)) - hw + r;
    const qy = Math.abs(py - (b.y + hh)) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}
/** Polynomial smooth minimum: `min(a, b)` with the corner rounded over a width `k` (k ≤ 0 is the plain minimum). */
function smin(a, b, k) {
    if (!(k > 0))
        return Math.min(a, b);
    const h = Math.max(k - Math.abs(a - b), 0) / k;
    return Math.min(a, b) - h * h * k * 0.25;
}
/** The field of a group: its smooth union at `(x, y)`. */
function liquidAt(blobs, k, x, y) {
    let d = Infinity;
    for (const b of blobs)
        d = d === Infinity ? sdRoundRect(x, y, b) : smin(d, sdRoundRect(x, y, b), k);
    return d;
}
const usable = (b) => b.w > 0.5 && b.h > 0.5 && Number.isFinite(b.x + b.y + b.w + b.h);
/**
 * Trace the outline of the smooth union of `blobs` (marching squares on a grid of `step` px, edges found by linear
 * interpolation, saddles settled by the cell's centre). The grid grows its step when the box is large, so a trace costs
 * at most about 40 000 samples.
 */
function liquidLoops(blobs, k, step = 2) {
    const bs = blobs.filter(usable);
    if (!bs.length)
        return { x: 0, y: 0, w: 0, h: 0, loops: [] };
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const b of bs) {
        x0 = Math.min(x0, b.x);
        y0 = Math.min(y0, b.y);
        x1 = Math.max(x1, b.x + b.w);
        y1 = Math.max(y1, b.y + b.h);
    }
    const kk = Math.max(0, k);
    let s = Math.max(0.5, step);
    const pad0 = kk * 0.25 + 2;
    while (((x1 - x0 + 2 * pad0) / s) * ((y1 - y0 + 2 * pad0) / s) > 40000)
        s *= 1.25;
    const pad = pad0 + 2 * s;
    x0 -= pad;
    y0 -= pad;
    x1 += pad;
    y1 += pad;
    const nx = Math.ceil((x1 - x0) / s) + 1;
    const ny = Math.ceil((y1 - y0) / s) + 1;
    const v = new Float32Array(nx * ny);
    for (let j = 0; j < ny; j++) {
        const y = y0 + j * s;
        for (let i = 0; i < nx; i++)
            v[j * nx + i] = liquidAt(bs, kk, x0 + i * s, y);
    }
    // edge ids: 2·(j·nx + i) is the edge from (i, j) to (i+1, j); +1 the edge from (i, j) to (i, j+1)
    const n1 = new Int32Array(2 * nx * ny).fill(-1);
    const n2 = new Int32Array(2 * nx * ny).fill(-1);
    const used = [];
    const link = (a, b) => {
        if (n1[a] < 0) {
            n1[a] = b;
            used.push(a);
        }
        else
            n2[a] = b;
        if (n1[b] < 0) {
            n1[b] = a;
            used.push(b);
        }
        else
            n2[b] = a;
    };
    for (let j = 0; j < ny - 1; j++) {
        for (let i = 0; i < nx - 1; i++) {
            const p = j * nx + i;
            const tl = v[p];
            const tr = v[p + 1];
            const br = v[p + nx + 1];
            const bl = v[p + nx];
            const c = (tl < 0 ? 8 : 0) | (tr < 0 ? 4 : 0) | (br < 0 ? 2 : 0) | (bl < 0 ? 1 : 0);
            if (c === 0 || c === 15)
                continue;
            const T = 2 * p;
            const B = 2 * (p + nx);
            const L = 2 * p + 1;
            const R = 2 * (p + 1) + 1;
            const centre = (tl + tr + br + bl) / 4 < 0;
            switch (c) {
                case 1:
                case 14:
                    link(L, B);
                    break;
                case 2:
                case 13:
                    link(B, R);
                    break;
                case 3:
                case 12:
                    link(L, R);
                    break;
                case 4:
                case 11:
                    link(T, R);
                    break;
                case 6:
                case 9:
                    link(T, B);
                    break;
                case 7:
                case 8:
                    link(T, L);
                    break;
                case 5:
                    if (centre) {
                        link(T, L);
                        link(B, R);
                    }
                    else {
                        link(T, R);
                        link(L, B);
                    }
                    break;
                case 10:
                    if (centre) {
                        link(T, R);
                        link(L, B);
                    }
                    else {
                        link(T, L);
                        link(B, R);
                    }
                    break;
            }
        }
    }
    const point = (e, out) => {
        const p = e >> 1;
        const i = p % nx;
        const j = (p - i) / nx;
        const a = v[p];
        if (e & 1) {
            const b = v[p + nx];
            const t = a === b ? 0.5 : a / (a - b);
            out.push(x0 + i * s, y0 + (j + t) * s);
        }
        else {
            const b = v[p + 1];
            const t = a === b ? 0.5 : a / (a - b);
            out.push(x0 + (i + t) * s, y0 + j * s);
        }
    };
    const seen = new Uint8Array(2 * nx * ny);
    const loops = [];
    for (const start of used) {
        if (seen[start])
            continue;
        const pts = [];
        let prev = -1;
        let cur = start;
        while (cur >= 0 && !seen[cur]) {
            seen[cur] = 1;
            point(cur, pts);
            const next = n1[cur] !== prev ? n1[cur] : n2[cur];
            prev = cur;
            cur = next;
        }
        if (pts.length >= 6)
            loops.push(pts);
    }
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0, loops };
}
const f1 = (n) => String(Math.round(n * 10) / 10);
/** An SVG / CSS path for the loops, moved by `(-ox, -oy)`. */
function loopsPath(loops, ox = 0, oy = 0) {
    const out = [];
    for (const l of loops) {
        out.push(`M${f1(l[0] - ox)} ${f1(l[1] - oy)}`);
        for (let i = 2; i < l.length; i += 2)
            out.push(`L${f1(l[i] - ox)} ${f1(l[i + 1] - oy)}`);
        out.push('Z');
    }
    return out.join('');
}
/** A rounded rectangle as a path, moved by `(-ox, -oy)` and shrunk by `inset` on every side. */
function roundRectPath(b, ox = 0, oy = 0, inset = 0) {
    const x = b.x - ox + inset;
    const y = b.y - oy + inset;
    const w = Math.max(0, b.w - 2 * inset);
    const h = Math.max(0, b.h - 2 * inset);
    if (!w || !h)
        return '';
    const r = Math.max(0, Math.min(b.r - inset, w / 2, h / 2));
    return `M${f1(x + r)} ${f1(y)}H${f1(x + w - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w)} ${f1(y + r)}V${f1(y + h - r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + w - r)} ${f1(y + h)}H${f1(x + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x)} ${f1(y + h - r)}V${f1(y + r)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x + r)} ${f1(y)}Z`;
}
/** The bodies a surface leaves out, as one path (overlapping bodies are merged first, so even-odd filling stays a hole). */
function holesPath(cut, ox, oy, inset) {
    const bs = cut.filter(usable);
    if (!bs.length)
        return '';
    if (bs.length === 1)
        return roundRectPath(bs[0], ox, oy, inset);
    const grown = bs.map((b) => ({ x: b.x + inset, y: b.y + inset, w: Math.max(0, b.w - 2 * inset), h: Math.max(0, b.h - 2 * inset), r: Math.max(0, b.r - inset) }));
    return loopsPath(liquidLoops(grown, 0, 1.5).loops, ox, oy);
}
/** A body from an element's box (`ox`, `oy`: the origin of the space, e.g. a host's top-left corner). */
function blobOf(el, ox = 0, oy = 0, radius) {
    const r = el.getBoundingClientRect();
    let rad = radius;
    if (rad === undefined) {
        const cs = getComputedStyle(el);
        const raw = parseFloat(cs.borderTopLeftRadius) || 0;
        const lw = el.offsetWidth || r.width;
        rad = lw ? raw * (r.width / lw) : raw;
    }
    return { x: r.left - ox, y: r.top - oy, w: r.width, h: r.height, r: Math.min(rad, r.width / 2, r.height / 2) };
}
/* ------------------------------------------------------------- support ------------------------------------------- */
let pathClip = null;
/** Can liquid glass run here: motion allowed and CSS `clip-path: path()` supported. `<html data-mo-glass="flat">` turns it off. */
function liquidOk() {
    if (base.prefersReducedMotion())
        return false;
    if (typeof document !== 'undefined' && document.documentElement.getAttribute('data-mo-glass') === 'flat')
        return false;
    if (pathClip === null) {
        try {
            pathClip = typeof CSS !== 'undefined' && !!CSS.supports?.('clip-path', 'path("M0 0H1V1Z")') && typeof getComputedStyle === 'function';
        }
        catch {
            pathClip = false;
        }
    }
    return pathClip;
}
/** The look of a glass element, for liquid that has to pass for it (its SVG lens is left out: the shape is not its). */
function lookOf(el) {
    const cs = getComputedStyle(el);
    const raw = (cs.backdropFilter || cs.webkitBackdropFilter || '').replace(/url\([^)]*\)/g, '').trim();
    return { background: cs.backgroundColor || 'rgba(255,255,255,.28)', backdrop: raw && raw !== 'none' ? raw : 'blur(8px) saturate(1.6)' };
}
const svgEl = (tag, attrs = {}) => {
    const e = document.createElementNS(SVG$1, tag);
    for (const [a, b] of Object.entries(attrs))
        e.setAttribute(a, b);
    return e;
};
/**
 * A liquid glass surface. `fixed` puts it over the page (in the top layer where the browser has one, so open it before
 * the popover that should sit above it); otherwise it is the first child of `parent` (which must be positioned) and lies
 * under the parent's other children. `shadow` adds a soft drop shadow outside the outline.
 */
function liquidLayer(parent, o = {}) {
    const id = `usa-lg-lq${++uid$1}`;
    const el = document.createElement('div');
    el.className = `usa-lg-liquid${o.className ? ` ${o.className}` : ''}`;
    el.setAttribute('aria-hidden', 'true');
    el.dataset.place = o.fixed ? 'fixed' : 'in';
    const glass = document.createElement('div');
    glass.className = 'usa-lg-liquid-glass';
    const svg = svgEl('svg', { class: 'usa-lg-liquid-svg', width: '0', height: '0' });
    const defs = svgEl('defs');
    const grad = svgEl('linearGradient', { id: `${id}g`, x1: '0', y1: '0', x2: '1', y2: '1' });
    for (const [off, a] of [['0', '.95'], ['.38', '.16'], ['.62', '.05'], ['1', '.6']])
        grad.append(svgEl('stop', { offset: off, 'stop-color': '#fff', 'stop-opacity': a }));
    const clip = svgEl('clipPath', { id: `${id}c` });
    const clipShape = svgEl('path', { 'clip-rule': 'evenodd' });
    clip.append(clipShape);
    const blur = svgEl('filter', { id: `${id}b`, x: '-20%', y: '-20%', width: '140%', height: '140%' });
    blur.append(svgEl('feGaussianBlur', { stdDeviation: '9' }));
    const outside = svgEl('mask', { id: `${id}m`, maskUnits: 'userSpaceOnUse', x: '0', y: '0', width: '0', height: '0' });
    const outsideAll = svgEl('rect', { fill: '#fff', x: '0', y: '0', width: '0', height: '0' });
    const outsideHole = svgEl('path', { fill: '#000' });
    outside.append(outsideAll, outsideHole);
    defs.append(grad, clip, blur, outside);
    const shadowG = svgEl('g', { mask: `url(#${id}m)` });
    const shadow = svgEl('path', { fill: 'rgba(10,20,40,.2)', filter: `url(#${id}b)`, transform: 'translate(0 9)' });
    shadowG.append(shadow);
    const rimG = svgEl('g', { 'clip-path': `url(#${id}c)` });
    const rim = svgEl('path', { fill: 'none', stroke: `url(#${id}g)`, 'stroke-width': '2.2' });
    const glow = svgEl('path', { fill: 'none', stroke: 'rgba(255,255,255,.28)', 'stroke-width': '6', filter: `url(#${id}b)` });
    rimG.append(glow, rim);
    svg.append(defs);
    if (o.shadow)
        svg.append(shadowG);
    svg.append(rimG);
    el.append(glass, svg);
    if (o.fixed) {
        (parent || document.body).append(el);
        if (o.top !== false && typeof el.showPopover === 'function')
            el.setAttribute('popover', 'manual');
    }
    else
        parent.prepend(el);
    let shown = false;
    const show = (on) => {
        if (on === shown)
            return;
        shown = on;
        el.toggleAttribute('data-on', on);
        if (o.fixed && el.hasAttribute('popover')) {
            try {
                if (on)
                    el.showPopover();
                else
                    el.hidePopover();
            }
            catch {
                /* not connected */
            }
        }
    };
    return {
        el,
        draw(blobs, k, cut = []) {
            const out = liquidLoops(blobs, k);
            if (!out.loops.length) {
                glass.style.clipPath = 'path("M0 0Z")';
                return null;
            }
            const px = Math.floor(out.x);
            const py = Math.floor(out.y);
            const w = Math.ceil(out.w) + 1;
            const h = Math.ceil(out.h) + 1;
            // the shadow spreads past the outline: the layer is that much larger
            const m = o.shadow ? 28 : 4;
            const lx = px - m;
            const ly = py - m;
            const lw = w + 2 * m;
            const lh = h + 2 * m;
            el.style.left = `${lx}px`;
            el.style.top = `${ly}px`;
            el.style.width = `${lw}px`;
            el.style.height = `${lh}px`;
            const shape = loopsPath(out.loops, lx, ly);
            const holes = holesPath(cut, lx, ly, 0.75);
            glass.style.clipPath = `path(evenodd, "${shape}${holes}")`;
            svg.setAttribute('width', String(lw));
            svg.setAttribute('height', String(lh));
            svg.setAttribute('viewBox', `0 0 ${lw} ${lh}`);
            // the rim runs only where this glass has an edge of its own, not along the glass it leaves out
            clipShape.setAttribute('d', shape + holesPath(cut, lx, ly, -1.5));
            rim.setAttribute('d', shape);
            glow.setAttribute('d', shape);
            if (o.shadow) {
                for (const n of [outside, outsideAll]) {
                    n.setAttribute('width', String(lw));
                    n.setAttribute('height', String(lh));
                }
                outsideHole.setAttribute('d', shape);
                shadow.setAttribute('d', shape);
            }
            return out;
        },
        look(l) {
            glass.style.background = l.background;
            glass.style.setProperty('-webkit-backdrop-filter', l.backdrop);
            glass.style.backdropFilter = l.backdrop;
        },
        show,
        dispose() {
            show(false);
            el.remove();
        },
    };
}

/**
 * 17.33 liquid glass engine: the DOM half of the `mo-glass-*` family.
 *
 * - `glassify()` turns an element into refracting glass. Where the browser can run an SVG filter as a backdrop filter
 *   (Chromium), a lens map is drawn once per size on a canvas and the backdrop is pushed through it, so the rim bends and
 *   magnifies what is behind (optionally split into a hint of colour). Elsewhere the same element is frosted glass with
 *   the same rim light. Maps are cached by size, and nothing runs per frame.
 * - `createPop()` opens a panel out of its control: it grows from the control's shape (on a neck that stretches and
 *   snaps, poured from one edge, unfolded over the control, or rising), reverses smoothly when interrupted, and closes
 *   on Escape or an outside press with focus going back.
 * - `rovingList()` is the keyboard for menus and lists: arrows, Home / End, type-ahead, Enter / Space.
 * - `glassIcon()` draws the family's small stroke icons.
 */
const SVG = 'http://www.w3.org/2000/svg';
let uid = 0;
/* ------------------------------------------------------------- support ------------------------------------------- */
let refracts = null;
/** Can this browser refract the backdrop (an SVG filter in `backdrop-filter`)? `<html data-mo-glass="flat">` turns it off. */
function refractionOk() {
    if (typeof document !== 'undefined' && document.documentElement.getAttribute('data-mo-glass') === 'flat')
        return false;
    if (refracts !== null)
        return refracts;
    try {
        const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
        const chromium = /Chrome\/|Chromium\/|Edg\//.test(ua) && !/Firefox\//.test(ua);
        refracts = chromium && typeof CSS !== 'undefined' && !!CSS.supports?.('backdrop-filter', 'blur(1px)');
    }
    catch {
        refracts = false;
    }
    return refracts;
}
/* ------------------------------------------------------------- defs ---------------------------------------------- */
let defsRoot = null;
function defs() {
    if (defsRoot && defsRoot.isConnected)
        return defsRoot;
    const s = document.createElementNS(SVG, 'svg');
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('width', '0');
    s.setAttribute('height', '0');
    s.setAttribute('class', 'usa-lg-defs');
    s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    document.body.append(s);
    defsRoot = s;
    return s;
}
const maps = /*#__PURE__*/ new Map();
/** The lens map of a size as a data URL (cached; at most 256 px on the long side). */
function lensUrl(w, h, r, bezel) {
    const key = glassKit33.lensKey(w, h, r, bezel);
    const hit = maps.get(key);
    if (hit)
        return hit;
    const res = Math.min(1, 256 / Math.max(w, h, 1));
    const { data, width, height } = glassKit33.lensPixels(w, h, r, bezel, res);
    let url = '';
    try {
        const c = document.createElement('canvas');
        c.width = width;
        c.height = height;
        const ctx = c.getContext('2d');
        if (ctx) {
            const img = ctx.createImageData(width, height);
            img.data.set(data);
            ctx.putImageData(img, 0, 0);
            url = c.toDataURL('image/png');
        }
    }
    catch {
        url = '';
    }
    if (maps.size > 160)
        maps.delete(maps.keys().next().value);
    maps.set(key, url);
    return url;
}
/**
 * Make `el` refracting glass. Its CSS (class `usa-lg-glass`) gives the frost, tint and rim; this adds the bend. The
 * filter follows the element's layout size (transforms do not rebuild it, so a spring that scales the glass is free).
 */
function glassify(el, opts = {}) {
    let o = { ...opts };
    if (!refractionOk() || typeof ResizeObserver === 'undefined') {
        el.setAttribute('data-lg', 'frost');
        return { refracts: false, refresh() { }, set(n) { o = { ...o, ...n }; }, dispose() { el.removeAttribute('data-lg'); } };
    }
    const id = `usa-lg-f${++uid}`;
    const filter = document.createElementNS(SVG, 'filter');
    filter.id = id;
    for (const [k, v] of Object.entries({ filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB', x: '0', y: '0' }))
        filter.setAttribute(k, v);
    defs().append(filter);
    el.setAttribute('data-lg', 'refract');
    let w = 0;
    let h = 0;
    let r = -1;
    let frame = 0;
    const build = () => {
        frame = 0;
        const nw = Math.round(el.offsetWidth);
        const nh = Math.round(el.offsetHeight);
        if (!nw || !nh)
            return;
        const cr = o.radius ?? (parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0);
        const nr = Math.min(cr, nw / 2, nh / 2);
        if (Math.abs(nw - w) < 2 && Math.abs(nh - h) < 2 && Math.abs(nr - r) < 1 && filter.childNodes.length)
            return;
        w = nw;
        h = nh;
        r = nr;
        const bezel = o.bezel ?? glassKit33.clamp(Math.min(w, h) * 0.4, 6, 36);
        const strength = o.strength ?? 18;
        const disp = glassKit33.clamp(o.dispersion ?? 0.08, 0, 0.4);
        filter.setAttribute('width', String(w));
        filter.setAttribute('height', String(h));
        const parts = [`<feImage href="${lensUrl(w, h, r, bezel)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="map"/>`];
        const dm = (scale, out) => `<feDisplacementMap in="SourceGraphic" in2="map" scale="${scale.toFixed(1)}" xChannelSelector="R" yChannelSelector="G" result="${out}"/>`;
        if (disp > 0.005) {
            parts.push(dm(strength * (1 - disp), 'dr'), dm(strength, 'dg'), dm(strength * (1 + disp), 'db'));
            parts.push('<feColorMatrix in="dr" type="matrix" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="r"/>');
            parts.push('<feColorMatrix in="dg" type="matrix" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="g"/>');
            parts.push('<feColorMatrix in="db" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="b"/>');
            parts.push('<feBlend in="r" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="b" mode="screen"/>');
        }
        else
            parts.push(dm(strength, 'out'));
        // innerHTML on an SVG element parses as SVG
        filter.innerHTML = parts.join('');
        el.style.setProperty('--lg-filter', `url(#${id})`);
    };
    const schedule = () => {
        if (!frame)
            frame = base.raf(build, el);
    };
    const ro = new ResizeObserver(schedule);
    ro.observe(el);
    build();
    return {
        refracts: true,
        refresh: build,
        set(n) {
            o = { ...o, ...n };
            w = h = 0;
            schedule();
        },
        dispose() {
            ro.disconnect();
            if (frame)
                base.caf(frame);
            filter.remove();
            el.style.removeProperty('--lg-filter');
            el.removeAttribute('data-lg');
        },
    };
}
/** The page-wide tempo of glass openings (a component's own `tempo` wins). */
function setGlassTempo(t) {
}
/** Open / close durations in ms for a tempo (0 under reduced motion). */
function durations(t, base$1 = [520, 380]) {
    if (base.prefersReducedMotion())
        return [0, 0];
    return t === 'quick' ? [250, 200] : base$1;
}
const SPRING_OUT = 'cubic-bezier(.3,1.35,.5,1)';
const SOFT_OUT = 'cubic-bezier(.22,1,.36,1)';
const topLayer = (p) => typeof p.showPopover === 'function';
/**
 * A panel that grows out of its control. The panel is shown in the top layer where the browser has one (popover API),
 * else fixed; it is placed beside the control (flipping when there is no room) or over it (`center`).
 */
function createPop(o) {
    const { panel, trigger } = o;
    const anchorOf = () => (o.anchor ? o.anchor() : trigger);
    let open = false;
    let anim = null;
    let neck = null;
    let offs = [];
    // liquid: the panel's glass and its control's are one body while it opens and closes
    let lq = null;
    let fade = null;
    panel.hidden = true;
    if (topLayer(panel))
        panel.setAttribute('popover', 'manual');
    panel.classList.add('usa-lg-pop');
    const place = () => {
        const a = anchorOf().getBoundingClientRect();
        const vw = window.innerWidth || 1024;
        const vh = window.innerHeight || 768;
        if (o.matchWidth)
            panel.style.width = `${Math.round(a.width)}px`;
        const w = panel.offsetWidth;
        const h = panel.offsetHeight;
        let x;
        let y;
        let side = o.side || 'bottom';
        if (o.mode === 'center') {
            x = glassKit33.clamp(a.left + (a.width - w) / 2, 8, Math.max(8, vw - w - 8));
            // over the control: its centre (bottom = rises up from the control, top = drops from it)
            y = side === 'top' ? a.top + a.height - h : a.top;
            y = glassKit33.clamp(y, 8, Math.max(8, vh - h - 8));
        }
        else {
            const p = glassKit33.placePanel(a, w, h, vw, vh, side, o.align || 'center', o.gap ?? 12, true);
            x = p.x;
            y = p.y;
            side = p.side;
        }
        panel.style.left = `${x}px`;
        panel.style.top = `${y}px`;
        panel.setAttribute('data-side', side);
        // the control's box in the panel's own coordinates: where the glass starts
        const ax = a.left - x;
        const ay = a.top - y;
        panel.style.setProperty('--pop-ax', `${ax}px`);
        panel.style.setProperty('--pop-ay', `${ay}px`);
        return { a, x, y, w, h, side, ax, ay };
    };
    const startClip = (g) => {
        const { a, w, h, side, ax, ay } = g;
        const tr = parseFloat(getComputedStyle(anchorOf()).borderTopLeftRadius) || a.height / 2;
        const ins = (t, r, b, l, rad) => `inset(${t}px ${r}px ${b}px ${l}px round ${rad}px)`;
        if (o.mode === 'center') {
            // exactly the control's shape, inside the panel
            return ins(ay, w - ax - a.width, h - ay - a.height, ax, tr);
        }
        if (o.mode === 'neck') {
            // a small bud at the edge that faces the control, centred on it
            const cx = glassKit33.clamp(ax + a.width / 2, 0, w);
            const cy = glassKit33.clamp(ay + a.height / 2, 0, h);
            const bud = 18;
            if (side === 'bottom')
                return ins(0, w - cx - bud, h - bud * 1.4, cx - bud, bud);
            if (side === 'top')
                return ins(h - bud * 1.4, w - cx - bud, 0, cx - bud, bud);
            if (side === 'right')
                return ins(cy - bud, w - bud * 1.4, h - cy - bud, 0, bud);
            return ins(cy - bud, 0, h - cy - bud, w - bud * 1.4, bud);
        }
        // pour / edge: a strip as wide as the control along the edge that faces it
        const l = glassKit33.clamp(ax, 0, w);
        const rgt = glassKit33.clamp(w - ax - a.width, 0, w);
        const t = glassKit33.clamp(ay, 0, h);
        const btm = glassKit33.clamp(h - ay - a.height, 0, h);
        const thin = Math.min(a.height, 40);
        if (side === 'bottom')
            return ins(0, rgt, h - thin, l, tr);
        if (side === 'top')
            return ins(h - thin, rgt, 0, l, tr);
        if (side === 'right')
            return ins(t, w - thin, btm, 0, tr);
        return ins(t, 0, btm, w - thin, tr);
    };
    const showNeck = (g, dur) => {
        if (o.mode !== 'neck' || !dur)
            return;
        const a = g.a;
        neck?.remove();
        neck = document.createElement('div');
        neck.className = 'usa-lg-neck';
        neck.setAttribute('aria-hidden', 'true');
        const vertical = g.side === 'top' || g.side === 'bottom';
        const cx = a.left + a.width / 2;
        const cy = a.top + a.height / 2;
        if (vertical) {
            const top = g.side === 'bottom' ? a.top + a.height - 6 : g.y + g.h - 6;
            const bottom = g.side === 'bottom' ? g.y + 6 : a.top + 6;
            Object.assign(neck.style, { left: `${cx - 14}px`, top: `${top}px`, width: '28px', height: `${Math.max(4, bottom - top)}px` });
        }
        else {
            const left = g.side === 'right' ? a.left + a.width - 6 : g.x + g.w - 6;
            const right = g.side === 'right' ? g.x + 6 : a.left + 6;
            Object.assign(neck.style, { left: `${left}px`, top: `${cy - 14}px`, width: `${Math.max(4, right - left)}px`, height: '28px' });
            neck.setAttribute('data-h', '');
        }
        const host = panel.parentElement || document.body;
        host.append(neck);
        if (topLayer(neck)) {
            neck.setAttribute('popover', 'manual');
            try {
                neck.showPopover();
            }
            catch {
                /* not connected */
            }
        }
        const axis = vertical ? 'scaleY' : 'scaleX';
        const cross = vertical ? 'scaleX' : 'scaleY';
        const n = neck;
        const a1 = n.animate([
            { transform: `${axis}(0) ${cross}(.6)`, opacity: 1, offset: 0 },
            { transform: `${axis}(1) ${cross}(.9)`, opacity: 1, offset: 0.45 },
            { transform: `${axis}(1) ${cross}(.18)`, opacity: 0.9, offset: 0.7 },
            { transform: `${axis}(1) ${cross}(0)`, opacity: 0, offset: 1 },
        ], { duration: dur * 1.1, easing: 'ease-out', fill: 'forwards' });
        a1.onfinish = () => n.remove();
    };
    /* ---- liquid: the panel is a body of glass that swells out of its control and the neck between them snaps ---- */
    const smooth = (a, b, x) => {
        const t = glassKit33.clamp((x - a) / (b - a), 0, 1);
        return t * t * (3 - 2 * t);
    };
    /** Where the body starts (and goes back to): a bud inside the control (neck) or the control's own outline. */
    const startBlob = (a, p, side) => {
        if (o.mode !== 'neck')
            return { ...a };
        const vertical = side === 'top' || side === 'bottom';
        const w = vertical ? Math.min(a.w, p.w) * 0.55 : a.h * 0.9;
        const h = vertical ? a.h * 0.8 : Math.min(a.h, p.h) * 0.8;
        return { x: a.x + (a.w - w) / 2, y: a.y + (a.h - h) / 2, w, h, r: Math.min(w, h) / 2 };
    };
    const edges = (b) => ({ l: b.x, t: b.y, r: b.x + b.w, b: b.y + b.h });
    const liquidStart = () => {
        if (lq)
            return;
        const host = panel.parentElement || document.body;
        const layer = liquidLayer(host, { fixed: true, shadow: true });
        panel.before(layer.el);
        lq = { layer, s: null, opening: true, joined: true, t0: 0, d: 1 };
        layer.show(true);
    };
    const liquidEnd = () => {
        if (!lq)
            return;
        lq.s?.stop();
        lq.layer.dispose();
        lq = null;
        panel.removeAttribute('data-liquid');
        panel.style.clipPath = '';
        trigger.removeAttribute('data-lg-morph');
    };
    const runLiquid = (opening, dOpen, dClose) => {
        if (!lq)
            return;
        const L = lq;
        const g = place();
        const pr = parseFloat(getComputedStyle(panel).borderTopLeftRadius) || 22;
        if (!panel.hasAttribute('data-liquid')) {
            L.layer.look(lookOf(panel));
            panel.setAttribute('data-liquid', '');
        }
        L.layer.el.style.visibility = '';
        const A = blobOf(anchorOf());
        const P = { x: g.x, y: g.y, w: g.w, h: g.h, r: pr };
        const S = startBlob(A, P, g.side);
        const from = edges(S);
        const to = edges(P);
        const vertical = g.side === 'top' || g.side === 'bottom';
        // the edge that runs ahead and the one that follows
        const lead = g.side === 'bottom' ? 'b' : g.side === 'top' ? 't' : g.side === 'right' ? 'r' : 'l';
        const trail = { b: 't', t: 'b', r: 'l', l: 'r' }[lead];
        const center = o.mode === 'center';
        const kMax = o.mode === 'neck' ? 2 * (o.gap ?? 12) + 34 : center ? 22 : 2 * (o.gap ?? 12) + 18;
        if (center)
            trigger.toggleAttribute('data-lg-morph', opening);
        L.opening = opening;
        L.t0 = performance.now();
        L.d = opening ? dOpen : dClose;
        const frame = (v) => {
            const body = { x: v.l, y: v.t, w: v.r - v.l, h: v.b - v.t, r: 0 };
            // how far the body has come out, by the edge that follows
            const span = to[trail] - from[trail];
            const prog = Math.abs(span) > 0.5 ? glassKit33.clamp((v[trail] - from[trail]) / span, -0.2, 1.3) : glassKit33.clamp(vertical ? (body.h - S.h) / Math.max(1, P.h - S.h) : (body.w - S.w) / Math.max(1, P.w - S.w), -0.2, 1.3);
            body.r = Math.min(S.r + (P.r - S.r) * glassKit33.clamp(prog, 0, 1), body.w / 2, body.h / 2);
            // the neck holds while the body pulls away, then thins and snaps; closing, it forms again at once
            const el = (performance.now() - L.t0) / L.d;
            const k = L.opening ? kMax * (1 - smooth(0.6, 0.92, el)) : kMax * smooth(0, 0.35, el);
            const out = L.layer.draw([A, body], k, center ? [] : [A]);
            if (!out)
                return;
            panel.style.clipPath = `path("${loopsPath(out.loops, g.x, g.y)}")`;
            const joined = out.loops.length < 2;
            if (L.joined && !joined && L.opening) {
                // the neck snaps: both halves take the jolt
                const ax = vertical ? 'scaleY' : 'scaleX';
                trigger.animate([{ transform: 'none' }, { transform: `${ax}(1.06)` }, { transform: 'none' }], { duration: 380, easing: SOFT_OUT });
                L.s?.impulse({ [lead]: lead === 'b' || lead === 'r' ? 260 : -260 });
            }
            L.joined = joined;
        };
        const rest = () => {
            if (!lq || lq !== L)
                return;
            if (L.opening) {
                // settled: the panel's own glass takes over
                panel.removeAttribute('data-liquid');
                panel.style.clipPath = '';
                L.layer.el.style.visibility = 'hidden';
            }
            else {
                liquidEnd();
                hide();
            }
        };
        if (!L.s) {
            L.s = springSolver.createSpringGroup(from, { owner: panel, onUpdate: frame, onRest: rest, always: true, precision: 0.05 });
            L.joined = true;
        }
        const s = L.s;
        if (opening) {
            const leadSpring = { duration: dOpen * 0.9, bounce: 0.3 };
            const trailSpring = { duration: dOpen, bounce: 0.12 };
            const crossSpring = { duration: dOpen * 1.05, bounce: 0.24 };
            const cross = vertical ? ['l', 'r'] : ['t', 'b'];
            s.set({ [lead]: to[lead] }, { spring: center ? crossSpring : leadSpring });
            s.set({ [trail]: to[trail] }, { spring: center ? crossSpring : trailSpring });
            s.set({ [cross[0]]: to[cross[0]], [cross[1]]: to[cross[1]] }, { spring: crossSpring });
        }
        else {
            if (!s.animating)
                s.jump(to);
            const back = edges(startBlob(blobOf(anchorOf()), P, g.side));
            s.set(back, { spring: { duration: dClose * 1.1, bounce: 0.04 } });
            L.joined = true;
        }
    };
    const items = () => Array.from(panel.querySelectorAll('[role="option"],[role="menuitem"],[role="menuitemcheckbox"],[role="menuitemradio"],[data-glass-item]'));
    const run = (opening) => {
        const [dOpen, dClose] = o.durations || durations(o.tempo ? o.tempo() : 'default');
        if (lq && dOpen) {
            runLiquid(opening, dOpen, dClose);
            if (opening) {
                fade?.cancel();
                fade = null;
                items().forEach((it, i) => {
                    it.style.setProperty('--glass-i', String(i));
                    it.animate([{ opacity: 0, transform: 'translateY(-4px)', filter: 'blur(2px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], {
                        duration: dOpen * 0.6,
                        delay: dOpen * 0.3 + Math.min(240, i * 30),
                        easing: SOFT_OUT,
                        fill: 'backwards',
                    });
                });
            }
            else {
                fade?.cancel();
                fade = panel.animate([{ opacity: 1 }, { opacity: 0 }], { duration: Math.min(150, dClose * 0.4), easing: 'ease-out', fill: 'forwards' });
            }
            return;
        }
        const g = place();
        const from = startClip(g);
        const pr = parseFloat(getComputedStyle(panel).borderTopLeftRadius) || 22;
        const to = `inset(0px 0px 0px 0px round ${pr}px)`;
        if (anim && anim.playState === 'running') {
            // interrupted: play the same path the other way from where it is now
            anim.reverse();
            panel.toggleAttribute('data-ending', !opening);
            return;
        }
        if (!dOpen) {
            panel.style.clipPath = '';
            if (!opening)
                hide();
            return;
        }
        const dur = opening ? dOpen : dClose;
        const lift = g.side === 'top' ? 6 : g.side === 'bottom' ? -6 : 0;
        const frames = [
            { clipPath: from, transform: `translateY(${lift}px) scale(.98)`, opacity: o.mode === 'neck' ? 0.6 : 1 },
            { clipPath: to, transform: 'translateY(0) scale(1)', opacity: 1 },
        ];
        anim = panel.animate(opening ? frames : frames.slice().reverse(), { duration: dur, easing: opening ? SPRING_OUT : SOFT_OUT, fill: 'both' });
        panel.toggleAttribute('data-ending', !opening);
        if (opening) {
            showNeck(g, dur);
            items().forEach((it, i) => {
                it.style.setProperty('--glass-i', String(i));
                it.animate([{ opacity: 0, transform: 'translateY(-4px)', filter: 'blur(2px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], {
                    duration: dur * 0.6,
                    delay: Math.min(dur * 0.5, 40 + i * 28),
                    easing: SOFT_OUT,
                    fill: 'backwards',
                });
            });
        }
        const mine = anim;
        mine.onfinish = () => {
            if (anim !== mine)
                return;
            anim = null;
            if (panel.hasAttribute('data-ending'))
                hide();
            else {
                mine.cancel();
                panel.style.clipPath = '';
            }
        };
    };
    const hide = () => {
        anim?.cancel();
        anim = null;
        liquidEnd();
        fade?.cancel();
        fade = null;
        panel.removeAttribute('data-ending');
        panel.removeAttribute('data-open');
        if (topLayer(panel)) {
            try {
                panel.hidePopover();
            }
            catch {
                /* already hidden */
            }
        }
        panel.hidden = true;
        o.onHidden?.();
    };
    const within = (t) => panel.contains(t) || trigger.contains(t) || (o.inside ? o.inside().some((el) => el.contains(t)) : false);
    const onDoc = (e) => {
        const t = e.target;
        if (within(t))
            return;
        api.close('outside', false);
    };
    const onKey = (e) => {
        if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            api.close('escape', true);
        }
    };
    const onFocusOut = (e) => {
        const t = e.relatedTarget;
        if (!t || within(t))
            return;
        api.close('focus-out', false);
    };
    const onScroll = () => {
        if (open && !anim)
            place();
    };
    const api = {
        get isOpen() {
            return open;
        },
        open() {
            if (open)
                return;
            open = true;
            // the liquid surface goes into the top layer first, so the panel's content lies over it
            const [dOpen] = o.durations || durations(o.tempo ? o.tempo() : 'default');
            if (dOpen && !anim && liquidOk())
                liquidStart();
            panel.hidden = false;
            if (topLayer(panel)) {
                try {
                    panel.showPopover();
                }
                catch {
                    /* not connected */
                }
            }
            panel.setAttribute('data-open', '');
            trigger.setAttribute('aria-expanded', 'true');
            run(true);
            offs = [];
            const on = (t, type, fn, opt) => {
                t.addEventListener(type, fn, opt);
                offs.push(() => t.removeEventListener(type, fn, opt));
            };
            if (o.light !== false) {
                on(document, 'pointerdown', onDoc, true);
                on(panel, 'focusout', onFocusOut);
            }
            on(panel, 'keydown', onKey);
            on(window, 'resize', onScroll);
            on(window, 'scroll', onScroll, true);
            o.onOpen?.();
        },
        close(reason = 'close', focusBack = true) {
            if (!open)
                return;
            open = false;
            offs.splice(0).forEach((f) => f());
            trigger.setAttribute('aria-expanded', 'false');
            run(false);
            if (focusBack)
                trigger.focus({ preventScroll: true });
            o.onClose?.(reason);
        },
        toggle() {
            if (open)
                api.close('toggle', true);
            else
                api.open();
        },
        place() {
            if (open)
                place();
        },
        dispose() {
            offs.splice(0).forEach((f) => f());
            anim?.cancel();
            neck?.remove();
            liquidEnd();
            fade?.cancel();
            open = false;
        },
    };
    return api;
}
/* ------------------------------------------------------------- icons --------------------------------------------- */
/** Stroke icons on a 24 grid (Motionary's own drawings). */
const GLASS_ICONS = {
    play: 'M8 5.5v13l10.5-6.5z',
    pause: 'M8 5v14M16 5v14',
    arrow: 'M5 12h14M13 6l6 6-6 6',
    'arrow-left': 'M19 12H5M11 6l-6 6 6 6',
    'arrow-up': 'M12 19V5M6 11l6-6 6 6',
    check: 'M5 12.5l4.5 4.5L19 7.5',
    x: 'M6 6l12 12M18 6L6 18',
    plus: 'M12 5v14M5 12h14',
    minus: 'M5 12h14',
    search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM20 20l-4.6-4.6',
    more: 'M6 12h.01M12 12h.01M18 12h.01',
    dot: 'M12 12h.01',
    chevron: 'M9 6l6 6-6 6',
    bell: 'M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0',
    moon: 'M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z',
    sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4',
    volume: 'M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9a4 4 0 0 1 0 6',
    mute: 'M4 9.5h3.5L12 5.5v13l-4.5-4H4z',
    archive: 'M4 6h16v4H4zM5.5 10v8.5h13V10M10 14h4',
    flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
    trash: 'M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13',
    share: 'M12 15V4M8 8l4-4 4 4M5 12v7.5h14V12',
    folder: 'M3.5 6.5h6l2 2h9v10h-17z',
    tag: 'M3.5 12.5V4h8.5l8.5 8.5-8.5 8.5zM8 8h.01',
    mail: 'M3.5 6h17v12h-17zM4 6.5l8 6 8-6',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5a7.5 7.5 0 0 1 15 0',
    grid: 'M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z',
    list: 'M8.5 6H20M8.5 12H20M8.5 18H20M4 6h.01M4 12h.01M4 18h.01',
    rows: 'M4 5h16v5H4zM4 14h16v5H4z',
    cursor: 'M5 4l6.5 16 2.3-6.7L20.5 11z',
    crop: 'M6 2.5V18h15.5M2.5 6H18v15.5',
    type: 'M5 6.5V4.5h14v2M12 4.5v15M9 19.5h6',
    layers: 'M12 3.5l9 5-9 5-9-5zM3 13l9 5 9-5',
    copy: 'M8.5 8.5h11v11h-11zM15.5 8.5V4.5h-11v11h4',
    branch: 'M6 3.5v11M6 20.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM18 8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM18 8.5c0 5-12 4-12 7',
    location: 'M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
    navigate: 'M20 4L4 11l7 2 2 7z',
    calendar: 'M4 5.5h16v15H4zM4 10h16M8.5 3v4M15.5 3v4',
    warning: 'M12 4l9 16H3zM12 10v4M12 17h.01',
    info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5h.01',
    error: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9 9l6 6M15 9l-6 6',
    success: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12.5l3 3 5-6',
    edit: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
    download: 'M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14',
    zoomin: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM20 20l-4.6-4.6M10.5 8v5M8 10.5h5',
    zoomout: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM20 20l-4.6-4.6M8 10.5h5',
    heart: 'M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.6 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z',
    star: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z',
    sparkle: 'M12 3.5l1.8 5.2 5.2 1.8-5.2 1.8L12 17.5l-1.8-5.2L5 10.5l5.2-1.8zM18.5 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z',
    send: 'M4 12l16-8-6 16-2.5-6.5z',
    settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12l2-1.5-2-3.5-2.4.6-1.6-1L14.5 4h-5L9 6.6l-1.6 1L5 7 3 10.5 5 12l-2 1.5L5 17l2.4-.6 1.6 1 .5 2.6h5l.5-2.6 1.6-1 2.4.6 2-3.5z',
};

/**
 * 17.11 looks: ready-made styles for the 17.11 widgets (and every other widget that reads the kit tokens).
 *
 * A look is a palette (its colors) combined with a treatment (its surfaces and effects: borders, shadows, glow,
 * frosted glass, type, picture filters, loop speed). Three families of seventeen treatments each, over forty palettes,
 * give 680 looks per family (17.11 shipped nine treatments over twelve palettes; 17.14 added eight of each; 17.15 and
 * 17.17 added ten palettes each; 17.17 gives every look a micro-interaction feel):
 *
 * - `ui` for page blocks: solid, outline, soft, glass, neon, brutal, paper, gradient, terminal, clay, neumorph, retro,
 *   pill, editorial, sketch, luxe, synth
 * - `parts` for interface parts: flat, elevated, outlined, frosted, cyber, blocky, pastel, window, console, tonal,
 *   acrylic, cupertino, compact, skeuo, inset, hairline, dusk
 * - `motion` for motion and depth: vivid, noir, sepia, duotone, glow, polaroid, film, blueprint, holo, charcoal,
 *   infrared, blockbuster, dreamy, matte, thermal, nightvision, comic
 *
 * Put `look="neon-ocean"` (or `data-mo-look="neon-ocean"`) on a widget or any ancestor after `adoptLooks()`, or call
 * `applyLook(el, 'neon-ocean')`, which adopts just that one rule. A look only sets `--mo-kit-*` tokens, the text color
 * and sometimes the font family, so any token can still be overridden next to it. See docs/looks-17-11.md.
 */
/** Palette: ink, paper, accent, second accent. `DARK_PALETTES` lists the dark ones. */
const LOOK_PALETTES = {
    indigo: ['#18181b', '#ffffff', '#4f46e5', '#a855f7'],
    ocean: ['#0c2a3e', '#f0f9ff', '#0369a1', '#22d3ee'],
    forest: ['#14281d', '#f3f8f2', '#15803d', '#a3e635'],
    sunset: ['#3b1d0e', '#fff7ed', '#c2410c', '#fb7185'],
    rose: ['#3f0d1f', '#fff1f5', '#be123c', '#f472b6'],
    grape: ['#2a1240', '#faf5ff', '#7c3aed', '#e879f9'],
    amber: ['#2f2104', '#fffbeb', '#b45309', '#facc15'],
    slate: ['#0f172a', '#f8fafc', '#475569', '#94a3b8'],
    mint: ['#062a24', '#f0fdfa', '#0f766e', '#34d399'],
    coral: ['#3a1410', '#fff5f2', '#c43d1c', '#ffb703'],
    midnight: ['#e2e8f0', '#0b1020', '#818cf8', '#22d3ee'],
    ember: ['#fef3c7', '#1c1210', '#fb923c', '#f87171'],
    // 17.14
    cherry: ['#3b0a0f', '#fff5f5', '#b91c1c', '#fca5a5'],
    olive: ['#1f2410', '#f9faf1', '#4d6b0f', '#bef264'],
    cobalt: ['#0b1640', '#f3f6ff', '#1d4ed8', '#60a5fa'],
    plum: ['#2b0b2a', '#fdf4fb', '#a21caf', '#f0abfc'],
    sand: ['#2b2418', '#fbf8f1', '#8a5a1f', '#e7c98b'],
    teal: ['#042f2e', '#effcfa', '#0e7490', '#5eead4'],
    aurora: ['#e0f2fe', '#06121f', '#a78bfa', '#34d399'],
    velvet: ['#fce7f3', '#1a0b16', '#f472b6', '#fbbf24'],
    // 17.15
    lavender: ['#1e1b3a', '#f7f5ff', '#6d28d9', '#c4b5fd'],
    moss: ['#18230f', '#f6f8ef', '#3f6212', '#d9f99d'],
    copper: ['#2a160c', '#fdf6f0', '#9a3412', '#fdba74'],
    lagoon: ['#062430', '#f0fbfc', '#155e75', '#67e8f9'],
    berry: ['#2a0a1f', '#fdf2f8', '#9d174d', '#f9a8d4'],
    sage: ['#1a2620', '#f4f7f4', '#3f6b56', '#a7c4b5'],
    espresso: ['#2b1d16', '#faf6f2', '#6f4e37', '#d6b48c'],
    navy: ['#0a1433', '#f5f7fc', '#1e3a8a', '#fbbf24'],
    obsidian: ['#e5e7eb', '#0a0a0c', '#a3e635', '#38bdf8'],
    abyss: ['#ccfbf1', '#03141a', '#2dd4bf', '#818cf8'],
    // 17.17
    jade: ['#052e1f', '#effdf6', '#047857', '#6ee7b7'],
    saffron: ['#2e1a02', '#fffaeb', '#a16207', '#fde047'],
    denim: ['#0f1b2d', '#f4f7fb', '#2f5d8a', '#93c5fd'],
    orchid: ['#2e0b33', '#fcf4ff', '#86198f', '#e9a8f5'],
    rust: ['#2b1206', '#fdf5f0', '#9a3b12', '#fbbf24'],
    spruce: ['#06211f', '#f0f8f7', '#115e59', '#5eead4'],
    flamingo: ['#3a0d1c', '#fff3f6', '#be185d', '#f9a8c9'],
    periwinkle: ['#16183a', '#f5f6ff', '#3f4bb8', '#b4bcfb'],
    onyx: ['#f4f4f5', '#0c0c0e', '#fda4af', '#fcd34d'],
    nebula: ['#ede9fe', '#0d0a1f', '#c084fc', '#67e8f9'],
};
/** The palettes with a dark paper. */
const DARK_PALETTES = ['midnight', 'ember', 'aurora', 'velvet', 'obsidian', 'abyss', 'onyx', 'nebula'];
/* ---------- color math (hex in, hex or rgb() out) ---------- */
const rgbOf = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const hexOf = (c) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
/** `a` mixed into `b`: `t` = 1 is all `a`. */
function mixHex(a, t, b) {
    const x = rgbOf(a);
    const y = rgbOf(b);
    return hexOf(x.map((v, i) => v * t + y[i] * (1 - t)));
}
/** A hex color with alpha, as `rgb(r g b / a)`. */
const alpha = (hex, a) => `rgb(${rgbOf(hex).join(' ')} / ${a})`;
/** Hue of a hex color in degrees (0–359). */
function hueOf(hex) {
    const [r, g, b] = rgbOf(hex).map((v) => v / 255);
    const max = Math.max(r, g, b);
    const d = max - Math.min(r, g, b);
    if (!d)
        return 0;
    const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return Math.round((h * 60 + 360) % 360);
}
/** WCAG contrast ratio of two hex colors. */
function contrastRatio(a, b) {
    const lum = (hex) => {
        const [r, g, b2] = rgbOf(hex).map((v) => {
            const c = v / 255;
            return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b2;
    };
    const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
    return (x + 0.05) / (y + 0.05);
}
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const NONE = '0 0 0 transparent';
/** A dark surface tinted by `tint`, with light ink and the bright accent: shared by neon, terminal, cyber, console. */
const darkSet = (p, base, tint, amount, ink) => {
    const paper = mixHex(tint, amount, base);
    return { dark: true, paper, bg: paper, ink, accent: p.a2, onAccent: paper, cta: p.a2, onCta: paper, ok: '#4ade80', bad: '#f87171' };
};
/** A light surface even for the dark palettes: deep ink and a deep accent. */
const lightSet = (p, paper) => {
    let accent = p.dark ? mixHex(p.accent, 0.62, '#111111') : p.accent;
    // a very bright accent (obsidian's lime) is still too light for white text after that mix: deepen it until it reads
    for (let t = 0.56; p.dark && t > 0.2 && contrastRatio('#ffffff', accent) < 4.5; t -= 0.06)
        accent = mixHex(p.accent, t, '#111111');
    return { dark: false, paper, bg: paper, ink: p.dark ? mixHex(p.accent, 0.22, '#14121a') : p.ink, accent, onAccent: '#ffffff' };
};
const LOOK_TREATMENTS = {
    ui: {
        solid: () => ({ radius: '14px', shadow: '0 18px 40px -22px rgb(0 0 0 / .45)' }),
        outline: (p) => ({ bw: '2px', line: p.accent, soft: p.paper, radius: '12px', shadow: NONE, cta: p.accent, onCta: p.on }),
        soft: (p) => ({ soft: mixHex(p.accent, 0.12, p.paper), line: 'transparent', radius: '18px', shadow: `0 10px 24px -18px ${alpha(p.accent, 0.6)}`, cta: p.accent, onCta: p.on }),
        glass: (p) => ({
            bg: mixHex(p.a2, 0.3, p.paper),
            paper: alpha(p.paper, 0.55),
            soft: alpha(p.paper, 0.35),
            line: p.dark ? 'rgb(255 255 255 / .16)' : 'rgb(255 255 255 / .6)',
            backdrop: 'blur(14px) saturate(1.5)',
            radius: '20px',
            shadow: `0 24px 48px -24px rgb(0 0 0 / .35), inset 0 1px 0 rgb(255 255 255 / ${p.dark ? 0.12 : 0.55})`,
        }),
        neon: (p) => {
            const d = darkSet(p, '#05050a', p.accent, 0.1, '#f5f5f7');
            return { ...d, soft: mixHex(p.a2, 0.12, d.paper), line: alpha(p.a2, 0.55), glow: `0 0 18px ${alpha(p.a2, 0.45)}`, radius: '12px', shadow: NONE };
        },
        brutal: (p) => ({ radius: '0px', bw: '3px', line: p.ink, shadow: `5px 5px 0 ${p.ink}`, soft: mixHex(p.a2, 0.25, p.paper), cta: p.accent, onCta: p.on, font: MONO }),
        paper: (p) => ({
            ...lightSet(p, mixHex(p.accent, 0.04, '#fffdf5')),
            bs: 'dashed',
            bw: '1.5px',
            dash: '4 4',
            radius: '6px',
            font: 'Georgia, "Times New Roman", serif',
        }),
        gradient: (p) => ({
            soft: mixHex(p.accent, 0.08, p.paper),
            cta: `linear-gradient(135deg, ${p.accent}, ${mixHex(p.a2, 0.55, p.ink)})`,
            onCta: p.on,
            radius: '16px',
            glow: `0 12px 30px -14px ${alpha(p.accent, 0.55)}`,
        }),
        terminal: (p) => {
            const d = darkSet(p, '#070908', p.accent, 0.06, mixHex(p.a2, 0.25, '#e8f5e9'));
            return { ...d, soft: mixHex(p.a2, 0.08, d.paper), line: alpha(p.a2, 0.4), radius: '4px', shadow: NONE, glow: `0 0 0 1px ${alpha(p.a2, 0.25)}`, font: MONO };
        },
        // 17.14
        clay: (p) => {
            const l = lightSet(p, mixHex(p.a2, 0.16, '#fbfaf8'));
            return { ...l, soft: mixHex(p.a2, 0.26, '#ffffff'), line: 'transparent', radius: '26px', shadow: `0 16px 28px -14px ${alpha(l.accent, 0.45)}, inset 0 -6px 12px ${alpha(l.accent, 0.12)}, inset 0 6px 10px rgb(255 255 255 / .7)`, cta: l.accent, onCta: '#ffffff' };
        },
        neumorph: (p) => {
            const base = p.dark ? mixHex(p.accent, 0.06, '#1b1d24') : mixHex(p.accent, 0.05, '#e9ecf2');
            const ink = p.dark ? '#e8eaf0' : p.ink;
            const accent = p.dark ? mixHex(p.accent, 0.8, '#ffffff') : mixHex(p.accent, 0.85, '#000000');
            return { dark: p.dark, paper: base, bg: base, ink, accent, onAccent: p.dark ? base : '#ffffff', soft: base, line: 'transparent', radius: '20px', shadow: p.dark ? '8px 8px 18px rgb(0 0 0 / .55), -6px -6px 14px rgb(255 255 255 / .05)' : '8px 8px 18px rgb(0 0 0 / .14), -8px -8px 18px rgb(255 255 255 / .9)', cta: accent, onCta: p.dark ? base : '#ffffff' };
        },
        retro: (p) => {
            const l = lightSet(p, '#c9c9c4');
            return { ...l, ink: '#111111', soft: '#dcdcd8', line: '#7a7a74', bw: '2px', bs: 'outset', radius: '0px', shadow: '1px 1px 0 #111111', accent: mixHex(l.accent, 0.7, '#000000'), cta: '#000080', onCta: '#ffffff', font: 'Tahoma, Verdana, "MS Sans Serif", sans-serif' };
        },
        pill: (p) => ({ radius: '999px', bw: '1.5px', line: alpha(p.accent, 0.45), soft: mixHex(p.accent, 0.1, p.paper), shadow: `0 6px 16px -10px ${alpha(p.accent, 0.7)}`, cta: p.accent, onCta: p.on }),
        editorial: (p) => {
            const l = lightSet(p, '#fffffb');
            return { ...l, ink: '#111111', soft: '#f3f2ec', line: '#111111', bw: '1px', radius: '0px', shadow: NONE, cta: '#111111', onCta: '#fffffb', font: '"Playfair Display", Didot, "Bodoni MT", Georgia, serif' };
        },
        sketch: (p) => {
            const l = lightSet(p, '#fdfcf7');
            return { ...l, soft: mixHex(p.a2, 0.14, '#fdfcf7'), line: l.ink, bw: '2px', bs: 'solid', radius: '255px 15px 225px 15px / 15px 225px 15px 255px', shadow: `2px 3px 0 ${alpha(l.ink, 0.85)}`, cta: l.accent, onCta: '#ffffff', font: '"Comic Neue", "Comic Sans MS", "Chalkboard SE", "Marker Felt", cursive' };
        },
        luxe: (p) => {
            const d = darkSet(p, '#0d0b08', p.accent, 0.05, '#f3ead6');
            const gold = mixHex(p.a2, 0.25, '#d9b45a');
            return { ...d, accent: gold, onAccent: d.paper, cta: gold, onCta: d.paper, soft: mixHex(gold, 0.08, d.paper), line: alpha(gold, 0.5), radius: '2px', shadow: '0 24px 50px -26px rgb(0 0 0 / .9)', glow: `0 0 0 1px ${alpha(gold, 0.3)}`, font: '"Cormorant Garamond", "Didot", Georgia, serif' };
        },
        synth: (p) => {
            const d = darkSet(p, '#12052a', p.accent, 0.12, '#fbe7ff');
            const pink = mixHex(p.a2, 0.35, '#ff4fd8');
            return { ...d, accent: pink, onAccent: d.paper, cta: `linear-gradient(90deg, ${pink}, ${mixHex(p.a2, 0.4, '#38e1ff')})`, onCta: d.paper, soft: mixHex(pink, 0.1, d.paper), line: alpha(pink, 0.55), radius: '10px', shadow: NONE, glow: `0 0 20px ${alpha(pink, 0.5)}, 0 0 2px ${alpha('#38e1ff', 0.8)}` };
        },
    },
    parts: {
        flat: (p) => ({ shadow: NONE, line: alpha(p.ink, 0.1), soft: mixHex(p.ink, 0.05, p.paper), radius: '10px', cta: p.accent, onCta: p.on }),
        elevated: () => ({ line: 'transparent', radius: '16px', shadow: '0 28px 60px -28px rgb(0 0 0 / .45), 0 2px 8px -2px rgb(0 0 0 / .12)' }),
        outlined: (p) => ({ bw: '1.5px', line: mixHex(p.accent, 0.55, p.paper), soft: mixHex(p.accent, 0.06, p.paper), radius: '12px', shadow: NONE, cta: p.accent, onCta: p.on }),
        frosted: (p) => ({
            bg: mixHex(p.accent, 0.3, p.paper),
            paper: alpha(mixHex(p.accent, 0.06, p.paper), 0.6),
            soft: alpha(p.paper, 0.4),
            line: p.dark ? 'rgb(255 255 255 / .15)' : 'rgb(255 255 255 / .6)',
            backdrop: 'blur(20px) saturate(1.6)',
            radius: '18px',
            shadow: '0 30px 60px -30px rgb(0 0 0 / .4)',
        }),
        cyber: (p) => {
            const d = darkSet(p, '#06070d', p.a2, 0.08, '#e6f1ff');
            return { ...d, soft: mixHex(p.a2, 0.12, d.paper), line: alpha(p.a2, 0.6), radius: '2px', shadow: NONE, glow: `0 0 0 1px ${alpha(p.a2, 0.35)}, 0 0 22px -4px ${alpha(p.a2, 0.55)}`, font: MONO };
        },
        blocky: (p) => ({ radius: '6px', bw: '2px', line: p.ink, shadow: `3px 3px 0 ${p.accent}`, soft: mixHex(p.a2, 0.2, p.paper), cta: p.accent, onCta: p.on }),
        pastel: (p) => {
            const l = lightSet(p, mixHex(p.accent, 0.07, '#ffffff'));
            return { ...l, soft: mixHex(p.a2, 0.18, '#ffffff'), line: mixHex(p.a2, 0.35, '#ffffff'), radius: '22px', shadow: `0 14px 30px -20px ${alpha(p.accent, 0.45)}`, cta: l.accent, onCta: '#ffffff' };
        },
        window: (p) => ({
            radius: '10px',
            soft: mixHex(p.ink, 0.07, p.paper),
            line: alpha(p.ink, 0.16),
            shadow: '0 22px 70px -20px rgb(0 0 0 / .5), 0 0 0 .5px rgb(0 0 0 / .2)',
            cta: p.accent,
            onCta: p.on,
            font: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
        }),
        console: (p) => {
            const d = darkSet(p, '#101216', p.accent, 0.05, '#e5e7eb');
            return { ...d, soft: mixHex('#ffffff', 0.06, d.paper), line: 'rgb(255 255 255 / .12)', radius: '8px', shadow: '0 20px 40px -24px rgb(0 0 0 / .8)', font: MONO };
        },
        // 17.14
        tonal: (p) => ({ soft: mixHex(p.accent, 0.14, p.paper), line: 'transparent', radius: '16px', shadow: NONE, cta: p.accent, onCta: p.on }),
        acrylic: (p) => ({
            bg: mixHex(p.a2, p.dark ? 0.22 : 0.45, p.paper),
            paper: alpha(p.paper, 0.72),
            soft: alpha(mixHex(p.accent, 0.1, p.paper), 0.6),
            line: p.dark ? 'rgb(255 255 255 / .1)' : 'rgb(0 0 0 / .08)',
            backdrop: 'blur(30px) saturate(1.25) brightness(1.05)',
            radius: '8px',
            shadow: '0 8px 16px rgb(0 0 0 / .14)',
            cta: p.accent,
            onCta: p.on,
            font: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif',
        }),
        cupertino: (p) => ({ radius: '13px', bw: '.5px', line: alpha(p.ink, 0.18), soft: mixHex(p.ink, 0.04, p.paper), shadow: '0 1px 2px rgb(0 0 0 / .08), 0 8px 24px -12px rgb(0 0 0 / .2)', cta: p.accent, onCta: p.on, font: '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif' }),
        compact: (p) => ({ radius: '4px', bw: '1px', line: alpha(p.ink, 0.2), soft: mixHex(p.ink, 0.03, p.paper), shadow: NONE, cta: p.ink, onCta: p.paper, font: 'Inter, "Helvetica Neue", Arial, sans-serif' }),
        skeuo: (p) => ({
            radius: '10px',
            bw: '1px',
            line: alpha(p.ink, 0.28),
            soft: mixHex(p.ink, 0.06, p.paper),
            shadow: `inset 0 1px 0 rgb(255 255 255 / ${p.dark ? 0.12 : 0.8}), 0 1px 2px rgb(0 0 0 / .3), 0 6px 14px -6px rgb(0 0 0 / .35)`,
            cta: `linear-gradient(${mixHex(p.accent, 0.82, '#ffffff')}, ${mixHex(p.accent, 0.85, '#000000')})`,
            onCta: '#ffffff',
        }),
        inset: (p) => ({ radius: '12px', line: 'transparent', soft: mixHex(p.ink, 0.07, p.paper), shadow: `inset 0 2px 6px ${alpha('#000000', p.dark ? 0.6 : 0.16)}, inset 0 0 0 1px ${alpha(p.ink, 0.08)}`, cta: p.accent, onCta: p.on }),
        hairline: (p) => ({ radius: '0px', bw: '1px', line: alpha(p.ink, 0.32), soft: p.paper, shadow: NONE, cta: 'transparent', onCta: p.ink, dash: '1 3', glow: `0 0 0 1px ${alpha(p.accent, 0.18)}` }),
        dusk: (p) => {
            const d = darkSet(p, '#141826', p.accent, 0.1, '#e6e9f5');
            // the second accent lifted toward white, so accent text stays readable on the slate
            const lit = mixHex(p.a2, 0.55, '#ffffff');
            return { ...d, accent: lit, cta: lit, soft: mixHex('#ffffff', 0.07, d.paper), line: 'rgb(255 255 255 / .1)', radius: '14px', shadow: '0 18px 36px -20px rgb(0 0 0 / .9)', glow: `0 1px 0 ${alpha(p.a2, 0.4)} inset` };
        },
    },
    motion: {
        vivid: (p) => ({ mediaFilter: 'saturate(1.35) contrast(1.06)', speed: '1.25', glow: `0 0 24px ${alpha(p.accent, 0.35)}` }),
        noir: (p) => ({
            dark: true,
            paper: '#0b0b0c',
            bg: '#0b0b0c',
            ink: '#f4f4f5',
            accent: mixHex(p.a2, 0.5, '#ffffff'),
            onAccent: '#0b0b0c',
            mediaFilter: 'grayscale(1) contrast(1.2) brightness(.95)',
            frame: '#18181b',
            beamA: '#ffffff',
            beamB: p.a2,
            speed: '.8',
        }),
        sepia: (p) => {
            const paper = mixHex(p.accent, 0.04, '#f6eedc');
            return { dark: false, paper, bg: paper, ink: '#3b2f20', accent: mixHex(p.accent, 0.35, '#6b3f17'), onAccent: '#ffffff', mediaFilter: 'sepia(.75) saturate(1.15) contrast(1.05)', frame: '#fbf6ea', beamA: mixHex(p.accent, 0.35, '#b0895a'), beamB: '#e9d5a8', speed: '.9' };
        },
        duotone: (p) => ({ mediaFilter: `grayscale(1) sepia(1) saturate(2.4) hue-rotate(${(hueOf(p.accent) - 38 + 360) % 360}deg) contrast(1.05)`, frame: mixHex(p.accent, 0.12, p.paper) }),
        glow: (p) => ({ mediaFilter: `brightness(1.06) drop-shadow(0 0 16px ${alpha(p.a2, 0.55)})`, glow: `0 0 32px ${alpha(p.a2, 0.5)}`, beamA: p.a2, beamB: p.accent }),
        polaroid: (p) => {
            const paper = mixHex(p.accent, 0.05, '#fafaf7');
            return { ...lightSet(p, paper), frame: '#ffffff', mediaRadius: '2px', mediaFilter: 'contrast(1.04) saturate(1.08)', shadow: '0 16px 28px -18px rgb(0 0 0 / .55)' };
        },
        film: () => ({ dark: true, paper: '#111111', bg: '#111111', ink: '#ececec', accent: '#f5c542', onAccent: '#111111', mediaFilter: 'contrast(1.12) saturate(.8) sepia(.18)', mediaRadius: '0px', frame: '#1c1c1c', speed: '.7' }),
        blueprint: (p) => {
            const paper = mixHex(p.accent, 0.35, '#0b1b3a');
            return { dark: true, paper, bg: paper, ink: '#e8f1ff', accent: '#e8f1ff', onAccent: paper, line: 'rgb(255 255 255 / .4)', bs: 'dashed', dash: '6 5', mediaFilter: 'grayscale(1) brightness(1.15) contrast(.95)', mediaRadius: '4px', frame: mixHex(p.accent, 0.3, '#0f2550'), beamA: '#e8f1ff', beamB: p.a2 };
        },
        holo: (p) => ({ mediaFilter: 'saturate(1.6) hue-rotate(18deg) contrast(1.05)', glow: `0 0 26px ${alpha(p.a2, 0.45)}`, beamA: p.a2, beamB: p.accent, speed: '1.5', mediaRadius: '22px' }),
        // 17.14
        charcoal: (p) => {
            const paper = '#f2f1ee';
            return { ...lightSet(p, paper), ink: '#1a1a1a', accent: '#1a1a1a', onAccent: paper, mediaFilter: 'grayscale(1) contrast(1.75) brightness(1.05)', mediaRadius: '0px', frame: '#fafaf8', beamA: '#1a1a1a', beamB: '#9ca3af', speed: '.85' };
        },
        infrared: (p) => ({ mediaFilter: 'invert(1) hue-rotate(180deg) saturate(1.8) contrast(1.1)', glow: `0 0 22px ${alpha('#ff3b6b', 0.4)}`, beamA: '#ff3b6b', beamB: p.a2, speed: '1.1' }),
        blockbuster: (p) => {
            const paper = mixHex(p.accent, 0.08, '#0d1416');
            return { dark: true, paper, bg: paper, ink: '#f1ede6', accent: '#ffb35c', onAccent: paper, mediaFilter: 'contrast(1.15) saturate(1.25) sepia(.2) hue-rotate(-12deg)', mediaRadius: '2px', frame: '#0a0f10', beamA: '#ffb35c', beamB: '#2dd4bf', speed: '.75' };
        },
        dreamy: (p) => ({ mediaFilter: 'blur(.6px) brightness(1.08) saturate(1.2) contrast(.92)', glow: `0 0 40px ${alpha(p.a2, 0.4)}`, mediaRadius: '28px', radius: '28px', speed: '.6', beamA: mixHex(p.a2, 0.5, '#ffffff'), beamB: p.a2 }),
        matte: (p) => ({ mediaFilter: 'contrast(.85) brightness(1.08) saturate(.78)', shadow: NONE, mediaRadius: '6px', frame: mixHex(p.ink, 0.05, p.paper), speed: '.9' }),
        thermal: (p) => {
            const paper = '#0a0612';
            return { dark: true, paper, bg: paper, ink: '#fdf2f8', accent: '#facc15', onAccent: paper, mediaFilter: 'grayscale(1) invert(.1) sepia(1) saturate(6) hue-rotate(-40deg) contrast(1.4)', glow: `0 0 26px ${alpha('#f97316', 0.5)}`, frame: '#1a0f24', beamA: '#facc15', beamB: mixHex(p.a2, 0.4, '#ef4444'), speed: '1.3' };
        },
        nightvision: () => {
            const paper = '#030a05';
            return { dark: true, paper, bg: paper, ink: '#c6f7c6', accent: '#4ade80', onAccent: paper, mediaFilter: 'grayscale(1) sepia(1) hue-rotate(70deg) saturate(3.2) brightness(1.15) contrast(1.2)', mediaRadius: '50% / 46%', frame: '#071a0c', glow: '0 0 30px rgb(74 222 128 / .35)', beamA: '#4ade80', beamB: '#bbf7d0', speed: '.95', font: MONO };
        },
        comic: (p) => ({ mediaFilter: 'contrast(1.45) saturate(1.7) brightness(1.03)', bw: '3px', line: p.ink, radius: '4px', mediaRadius: '0px', shadow: `5px 5px 0 ${p.ink}`, frame: '#ffffff', speed: '1.2', font: '"Bangers", "Comic Neue", "Comic Sans MS", cursive' }),
    },
};
/**
 * 17.17: how each treatment moves. Every look sets `--mo-feel`, which the spring core (`micro()`, the spring widgets)
 * reads, so a brutal look lands heavy, a clay look plays, a terminal look snaps: the motion matches the surface.
 */
const LOOK_FEELS = {
    ui: {
        solid: 'default', outline: 'crisp', soft: 'calm', glass: 'smooth', neon: 'snappy', brutal: 'heavy', paper: 'calm', gradient: 'bouncy', terminal: 'crisp',
        clay: 'playful', neumorph: 'smooth', retro: 'snappy', pill: 'bouncy', editorial: 'calm', sketch: 'playful', luxe: 'heavy', synth: 'bouncy',
    },
    parts: {
        flat: 'default', elevated: 'smooth', outlined: 'crisp', frosted: 'smooth', cyber: 'snappy', blocky: 'heavy', pastel: 'playful', window: 'snappy', console: 'crisp',
        tonal: 'calm', acrylic: 'smooth', cupertino: 'bouncy', compact: 'crisp', skeuo: 'heavy', inset: 'calm', hairline: 'crisp', dusk: 'calm',
    },
    motion: {
        vivid: 'bouncy', noir: 'calm', sepia: 'calm', duotone: 'smooth', glow: 'smooth', polaroid: 'playful', film: 'heavy', blueprint: 'crisp', holo: 'playful',
        charcoal: 'heavy', infrared: 'snappy', blockbuster: 'heavy', dreamy: 'calm', matte: 'smooth', thermal: 'snappy', nightvision: 'crisp', comic: 'playful',
    },
};
const LOOK_FAMILIES = /*#__PURE__*/ Object.keys(LOOK_TREATMENTS);
/* ---------- lookup ---------- */
let index = null;
function build() {
    const m = new Map();
    for (const family of LOOK_FAMILIES) {
        for (const [treatment, make] of Object.entries(LOOK_TREATMENTS[family])) {
            for (const palette of Object.keys(LOOK_PALETTES)) {
                const [ink, paper, accent, a2] = LOOK_PALETTES[palette];
                const dark = DARK_PALETTES.includes(palette);
                const p = { ink, paper, accent, a2, on: dark ? paper : '#ffffff', dark };
                const name = `${treatment}-${palette}`;
                const t = { ink, paper, accent, onAccent: p.on, bg: paper, dark, beamA: accent, beamB: a2, ...make(p) };
                // Every look sets every token, so a look inside another never inherits the outer one's surfaces.
                const solid = t.paper.startsWith('#') ? t.paper : t.bg;
                const spec = {
                    soft: mixHex(t.ink, 0.06, solid),
                    line: alpha(t.ink, 0.14),
                    radius: '14px',
                    shadow: t.dark ? '0 18px 40px -22px rgb(0 0 0 / .8)' : '0 18px 40px -22px rgb(0 0 0 / .45)',
                    glow: NONE,
                    bw: '1px',
                    bs: 'solid',
                    dash: 'none',
                    backdrop: 'none',
                    cta: t.ink,
                    onCta: solid,
                    ok: t.dark ? '#4ade80' : '#15803d',
                    bad: t.dark ? '#f87171' : '#b91c1c',
                    mediaFilter: 'none',
                    mediaRadius: '14px',
                    frame: '#ffffff',
                    speed: '1',
                    feel: LOOK_FEELS[family][treatment] ?? 'default',
                    ...t,
                };
                m.set(name, { name, family, treatment, palette, ...spec });
            }
        }
    }
    return m;
}
const all = () => (index ?? (index = build()));
/** Every look name, or a family's, in treatment then palette order. */
function lookNames(family) {
    return [...all().values()].filter((l) => !family || l.family === family).map((l) => l.name);
}
/** What a look sets, or null for an unknown name. */
function lookInfo(name) {
    return all().get(name) ?? null;
}
const TOKENS = [
    ['ink', 'ink'], ['paper', 'paper'], ['accent', 'accent'], ['onAccent', 'on-accent'], ['soft', 'soft'], ['line', 'line'],
    ['radius', 'radius'], ['shadow', 'shadow'], ['glow', 'glow'], ['bw', 'border-width'], ['bs', 'border-style'], ['dash', 'dash'],
    ['backdrop', 'backdrop'], ['cta', 'cta'], ['onCta', 'on-cta'], ['ok', 'ok'], ['bad', 'bad'], ['mediaFilter', 'media-filter'],
    ['mediaRadius', 'media-radius'], ['frame', 'frame'], ['speed', 'speed'], ['beamA', 'beam-a'], ['beamB', 'beam-b'],
];
/** A look's custom properties, as `{ '--mo-kit-ink': '#…', … }` (empty for an unknown name). */
function lookTokens(name) {
    const l = lookInfo(name);
    const out = {};
    if (!l)
        return out;
    for (const [key, token] of TOKENS)
        if (l[key] != null)
            out[`--mo-kit-${token}`] = String(l[key]);
    return out;
}
/** The CSS rule for one look (empty for an unknown name). */
function lookRule(name) {
    const l = lookInfo(name);
    if (!l)
        return '';
    const decl = Object.entries(lookTokens(name)).map(([k, v]) => `${k}:${v}`);
    decl.push('color:var(--mo-kit-ink)');
    if (l.font)
        decl.push(`font-family:${l.font}`);
    if (l.feel)
        decl.push(`--mo-feel:${l.feel}`);
    return `:where([look="${name}"],[data-mo-look="${name}"]){${decl.join(';')}}`;
}
/** The stylesheet for every look, or one family's. */
function looksCss(family) {
    return lookNames(family).map(lookRule).join('\n');
}
/** Add the rules for every look (or one family's) to the document, once. */
function adoptLooks(family) {
    base.adoptStyles(`mo-looks${family ? '-' + family : ''}`, looksCss(family));
}
/** Give `el` a look (adopting just that rule); null removes it. False for an unknown name. */
function applyLook(el, name) {
    if (!el)
        return false;
    if (name == null) {
        el.removeAttribute('data-mo-look');
        return true;
    }
    if (!lookInfo(name))
        return false;
    base.adoptStyles(`mo-look-${name}`, lookRule(name));
    el.setAttribute('data-mo-look', name);
    return true;
}

const WIDGETS = {
    '6.2': { 'usa-carousel': widgets_carousel.defineCarousel, 'usa-tab-bar': widgets_tabBar.defineTabBar, 'usa-disclosure': widgets_disclosure.defineDisclosure, 'usa-stories': widgets_stories.defineStories },
    '6.3': { 'usa-toast-stack': widgets_toastStack.defineToastStack, 'usa-modal': widgets_modal.defineModal, 'usa-sheet': widgets_modal.defineSheet, 'usa-menu': widgets_menu.defineMenu },
    '6.4': { 'usa-progress-ring': widgets_odometer.defineProgressRing, 'usa-odometer': widgets_odometer.defineOdometer, 'usa-skeleton-reveal': widgets_skeletonReveal.defineSkeletonReveal, 'usa-star-rating': widgets_starRating.defineStarRating },
    '6.5': { 'usa-milestones': widgets_milestones.defineMilestones, 'usa-masonry-flow': widgets_masonryFlow.defineMasonryFlow, 'usa-compare': widgets_compare.defineCompare, 'usa-cube-gallery': widgets_cubeGallery.defineCubeGallery },
    '6.6': { 'usa-dock': widgets_dock.defineDock, 'usa-nav-morph': widgets_navMorph.defineNavMorph, 'usa-menu-toggle': widgets_menuToggle.defineMenuToggle, 'usa-tip': widgets_tip.defineTip },
    '6.7': { 'usa-stepper': widgets_stepper.defineStepper, 'usa-pagination': widgets_pagination.definePagination, 'usa-segmented': widgets_segmented.defineSegmented, 'usa-switch': widgets_switch.defineSwitch },
    '6.8': { 'usa-kanban': widgets_kanban.defineKanban, 'usa-swipe-deck': widgets_swipeDeck.defineSwipeDeck, 'usa-weather-card': widgets_weatherCard.defineWeatherCard, 'usa-pull-cord': widgets_pullCord.definePullCord },
    '6.9': { 'usa-date-picker': widgets_datePicker.defineDatePicker, 'usa-color-picker': widgets_colorPicker.defineColorPicker, 'usa-file-drop': widgets_fileDrop.defineFileDrop, 'usa-keyframe-editor': widgets_keyframeEditor.defineKeyframeEditor },
    '7.1': { 'usa-music-player': widgets_musicPlayer.defineMusicPlayer, 'usa-volume-knob': widgets_volumeKnob.defineVolumeKnob, 'usa-equalizer': widgets_equalizer.defineEqualizer, 'usa-lyrics': widgets_lyrics.defineLyrics },
    '7.2': { 'usa-bar-chart': widgets_barChart.defineBarChart, 'usa-gauge': widgets_gauge.defineGauge, 'usa-sparkline': widgets_sparkline.defineSparkline, 'usa-kpi': widgets_kpi.defineKpi },
    '7.3': { 'usa-add-to-cart': widgets_addToCart.defineAddToCart, 'usa-cart-drawer': widgets_cartDrawer.defineCartDrawer, 'usa-product-gallery': widgets_productGallery.defineProductGallery, 'usa-countdown': widgets_countdown.defineCountdown },
    '7.4': { 'usa-message-list': widgets_messageList.defineMessageList, 'usa-reactions': widgets_reactions.defineReactions, 'usa-notification-bell': widgets_notificationBell.defineNotificationBell, 'usa-presence': widgets_presence.definePresence },
    '7.5': { 'usa-leaderboard': widgets_leaderboard.defineLeaderboard, 'usa-xp-bar': widgets_xpBar.defineXpBar, 'usa-badge-wall': widgets_badgeWall.defineBadgeWall, 'usa-prize-wheel': widgets_prizeWheel.definePrizeWheel },
    '7.6': { 'usa-globe': widgets_globe.defineGlobe, 'usa-location-card': widgets_locationCard.defineLocationCard },
    '7.7': { 'usa-field': widgets_field.defineField, 'usa-otp': widgets_otp.defineOtp, 'usa-upload-progress': widgets_uploadProgress.defineUploadProgress },
    '7.8': { 'usa-chat-composer': widgets_chatComposer.defineChatComposer, 'usa-suggestion-chips': widgets_suggestionChips.defineSuggestionChips, 'usa-voice-button': widgets_voiceButton.defineVoiceButton },
    '7.9': { 'usa-command-palette': widgets_commandPalette.defineCommandPalette, 'usa-shortcut': widgets_shortcut.defineShortcut },
    '8.0': { 'usa-clock-control': widgets_clockControl.defineClockControl, 'usa-hydrate': widgets_hydrate.defineHydrate },
    '8.1': { 'usa-red-envelope': widgets_redEnvelope.defineRedEnvelope, 'usa-festival-banner': widgets_festivalBanner.defineFestivalBanner },
    '8.2': { 'usa-terminal': widgets_terminal.defineTerminal, 'usa-retro-button': widgets_retroButton.defineRetroButton },
    '8.3': { 'usa-organic-card': widgets_organicCard.defineOrganicCard, 'usa-liquid-nav': widgets_liquidNav.defineLiquidNav },
    '8.4': { 'usa-hud-panel': widgets_hudPanel.defineHudPanel, 'usa-radar': widgets_radar.defineRadar },
    '8.5': { 'usa-sticky-wall': widgets_stickyWall.defineStickyWall, 'usa-sketch-chart': widgets_sketchChart.defineSketchChart },
    '8.6': { 'usa-theme-switcher': widgets_themeSwitcher.defineThemeSwitcher, 'usa-theme-surface': widgets_themeSurface.defineThemeSurface },
    '8.7': { 'usa-gyro-card': widgets_gyroCard.defineGyroCard, 'usa-gesture-sticker': widgets_gestureSticker.defineGestureSticker },
    '8.8': { 'usa-panorama': widgets_panorama.definePanorama, 'usa-spatial-card': widgets_spatialCard.defineSpatialCard },
    '8.9': { 'usa-code-export': widgets_codeExport.defineCodeExport, 'usa-prop-panel': widgets_propPanel.definePropPanel },
    '9.0': { 'usa-motion': widgets_motion.defineMotion, 'usa-plugin-store': widgets_pluginStore.definePluginStore },
    '9.1': { 'usa-chapter-nav': widgets_chapterNav.defineChapterNav, 'usa-scene': widgets_scene.defineScene },
    '9.2': { 'usa-lottie': widgets_lottie.defineLottie, 'usa-lottie-icon': widgets_lottieIcon.defineLottieIcon },
    '9.3': { 'usa-gen-art': widgets_genArt.defineGenArt, 'usa-bg-generator': widgets_bgGenerator.defineBgGenerator },
    '9.4': { 'usa-video-card': widgets_videoCard.defineVideoCard, 'usa-hero-video': widgets_heroVideo.defineHeroVideo },
    '9.5': { 'usa-motion-prefs': widgets_motionPrefs.defineMotionPrefs, 'usa-pause-all': widgets_pauseAll.definePauseAll },
    '9.6': { 'usa-perf-monitor': widgets_perfMonitor.definePerfMonitor, 'usa-worker-canvas': widgets_workerCanvas.defineWorkerCanvas },
    '9.7': { 'usa-motion-spec': widgets_motionSpec.defineMotionSpec },
    '9.8': { 'usa-native-preview': widgets_nativePreview.defineNativePreview },
    '10.1': { 'usa-plugin-card': widgets_pluginCard.definePluginCard, 'usa-install-button': widgets_installButton.defineInstallButton },
    '10.2': { 'usa-scroll-scene': widgets_scrollScene.defineScrollScene, 'usa-motion-inspector': widgets_motionInspector.defineMotionInspector },
    '10.3': { 'usa-route-transition': widgets_routeTransition.defineRouteTransition, 'usa-text-splitter': widgets_textSplitter.defineTextSplitter },
    '10.4': { 'usa-scroll-ring': widgets_scrollRing.defineScrollRing, 'usa-parallax-layers': widgets_parallaxLayers.defineParallaxLayers, 'usa-smooth-scroll': widgets_smoothScroll.defineSmoothScroll },
    '10.5': { 'usa-gl-scene': widgets_glScene.defineGlScene, 'usa-gpu-particles': widgets_gpuParticles.defineGpuParticles, 'usa-shader-backdrop': widgets_shaderBackdrop.defineShaderBackdrop },
    '10.6': { 'usa-lottie-player': widgets_lottiePlayer.defineLottiePlayer, 'usa-rive': widgets_rive.defineRive, 'usa-token-editor': widgets_tokenEditor.defineTokenEditor },
    '10.7': { 'usa-physics-playground': widgets_physicsPlayground.definePhysicsPlayground, 'usa-motion-prompt': widgets_motionPrompt.defineMotionPrompt },
    '17.3': { 'usa-mega-menu': widgets_megaMenu.defineMegaMenu, 'usa-nav-flyout': widgets_megaMenu.defineNavFlyout, 'usa-fullscreen-menu': widgets_fullscreenMenu.defineFullscreenMenu, 'usa-breadcrumbs': widgets_breadcrumbs.defineBreadcrumbs, 'usa-file-tree': widgets_fileTree.defineFileTree, 'usa-download-menu': widgets_downloadMenu.defineDownloadMenu, 'usa-title-sequence': widgets_titleSequence.defineTitleSequence },
    '18.11': { 'usa-watch-crown': widgets_watchCrown.defineWatchCrown, 'usa-vernier-caliper': widgets_vernierCaliper.defineVernierCaliper, 'usa-drafting-compass': widgets_draftingCompass.defineDraftingCompass, 'usa-slide-rule': widgets_slideRule.defineSlideRule },
    '18.10': { 'usa-sewing-machine': widgets_sewingMachine.defineSewingMachine, 'usa-thread-tension': widgets_threadTension.defineThreadTension, 'usa-steam-iron': widgets_steamIron.defineSteamIron, 'usa-bobbin-winder': widgets_bobbinWinder.defineBobbinWinder, 'usa-seam-gauge': widgets_seamGauge.defineSeamGauge, 'usa-size-chart': widgets_sizeChart.defineSizeChart, 'usa-fabric-bolt': widgets_fabricBolt.defineFabricBolt, 'usa-embroidery-hoop': widgets_embroideryHoop.defineEmbroideryHoop, 'usa-knitting-counter': widgets_knittingCounter.defineKnittingCounter, 'usa-button-gauge': widgets_buttonGauge.defineButtonGauge, 'usa-grainline': widgets_grainline.defineGrainline, 'usa-button-sewing': widgets_buttonSewing.defineButtonSewing },
    '18.9': { 'usa-enlarger-timer': widgets_enlargerTimer.defineEnlargerTimer, 'usa-safelight': widgets_safelight.defineSafelight, 'usa-process-trays': widgets_processTrays.defineProcessTrays, 'usa-film-advance': widgets_filmAdvance.defineFilmAdvance, 'usa-step-wedge': widgets_stepWedge.defineStepWedge, 'usa-negative-carrier': widgets_negativeCarrier.defineNegativeCarrier, 'usa-test-strip': widgets_testStrip.defineTestStrip, 'usa-lens-aperture': widgets_lensAperture.defineLensAperture, 'usa-chem-thermometer': widgets_chemThermometer.defineChemThermometer, 'usa-enlarging-easel': widgets_enlargingEasel.defineEnlargingEasel, 'usa-paper-trimmer': widgets_paperTrimmer.definePaperTrimmer, 'usa-paper-safe': widgets_paperSafe.definePaperSafe },
    '18.8': { 'usa-postage-scale': widgets_postageScale.definePostageScale, 'usa-wax-seal': widgets_waxSeal.defineWaxSeal, 'usa-postmark': widgets_postmark.definePostmark, 'usa-pigeonholes': widgets_pigeonholes.definePigeonholes, 'usa-po-box': widgets_poBox.definePoBox, 'usa-stamp-sheet': widgets_stampSheet.defineStampSheet, 'usa-franking-meter': widgets_frankingMeter.defineFrankingMeter, 'usa-pneumatic-tube': widgets_pneumaticTube.definePneumaticTube, 'usa-parcel-twine': widgets_parcelTwine.defineParcelTwine, 'usa-letter-opener': widgets_letterOpener.defineLetterOpener, 'usa-mail-bag': widgets_mailBag.defineMailBag, 'usa-mail-slot': widgets_mailSlot.defineMailSlot },
    '18.7': { 'usa-glass-folder': widgets_glassFolder.defineGlassFolder, 'usa-sand-player': widgets_sandPlayer.defineSandPlayer, 'usa-frost-card': widgets_frostCard.defineFrostCard, 'usa-studio-rail': widgets_studioRail.defineStudioRail, 'usa-fluted-glass': widgets_flutedGlass.defineFlutedGlass, 'usa-particle-orb': widgets_particleOrb.defineParticleOrb },
    '18.6': { 'usa-compass': widgets_compass.defineCompass, 'usa-barometer': widgets_barometer.defineBarometer, 'usa-rain-gauge': widgets_rainGauge.defineRainGauge, 'usa-anemometer': widgets_anemometer.defineAnemometer, 'usa-sundial': widgets_sundial.defineSundial, 'usa-campfire': widgets_campfire.defineCampfire, 'usa-star-finder': widgets_starFinder.defineStarFinder, 'usa-trail-map': widgets_trailMap.defineTrailMap, 'usa-lantern': widgets_lantern.defineLantern, 'usa-kite': widgets_kite.defineKite, 'usa-binoculars': widgets_binoculars.defineBinoculars, 'usa-firefly-jar': widgets_fireflyJar.defineFireflyJar },
    '18.0': { 'usa-line-loop': widgets_lineLoop.defineLineLoop, 'usa-light-loader': widgets_lightLoader.defineLightLoader, 'usa-pixel-status': widgets_pixelStatus.definePixelStatus, 'usa-agent-run': widgets_agentRun.defineAgentRun, 'usa-dot-matrix-gen': widgets_dotMatrixGen.defineDotMatrixGen, 'usa-agent-desk': widgets_agentDesk.defineAgentDesk, 'usa-moment-tile': widgets_momentGrid.defineMomentTile, 'usa-moment-grid': widgets_momentGrid.defineMomentGrid, 'usa-light-study': widgets_lightStudy.defineLightStudy, 'usa-drop-control': widgets_dropControl.defineDropControl, 'usa-cable-connect': widgets_cableConnect.defineCableConnect, 'usa-warm-moment': widgets_warmMoment.defineWarmMoment, 'usa-fluff-mascot': widgets_fluffMascot.defineFluffMascot, 'usa-jelly-switch': widgets_jellySwitch.defineJellySwitch, 'usa-tick-gauge': widgets_tickGauge.defineTickGauge, 'usa-peel-button': widgets_peelButton.definePeelButton, 'usa-refract-bar': widgets_refractBar.defineRefractBar, 'usa-glance-card': widgets_glanceCard.defineGlanceCard, 'usa-flow-edge': widgets_flowEdge.defineFlowEdge, 'usa-ribbon-player': widgets_ribbonPlayer.defineRibbonPlayer, 'usa-download-glow': widgets_downloadGlow.defineDownloadGlow, 'usa-bunny-state': widgets_bunnyState.defineBunnyState, 'usa-paw-refresh': widgets_pawRefresh.definePawRefresh },
    '17.34': { 'usa-candle': widgets_candle.defineCandle, 'usa-lava-lamp': widgets_lavaLamp.defineLavaLamp, 'usa-breath-guide': widgets_breathGuide.defineBreathGuide, 'usa-heart-monitor': widgets_heartMonitor.defineHeartMonitor, 'usa-houseplant': widgets_houseplant.defineHouseplant, 'usa-wind-chime': widgets_windChime.defineWindChime, 'usa-lighthouse': widgets_lighthouse.defineLighthouse, 'usa-tea-cup': widgets_teaCup.defineTeaCup, 'usa-pendulum-clock': widgets_pendulumClock.definePendulumClock, 'usa-aquarium': widgets_aquarium.defineAquarium, 'usa-moon-phase': widgets_moonPhase.defineMoonPhase, 'usa-pinwheel': widgets_pinwheel.definePinwheel },
    '17.33': { 'usa-celebrate': widgets_celebrate.defineCelebrate, 'usa-glass-button': widgets_glassButton.defineGlassButton, 'usa-glass-action-button': widgets_glassActionButton.defineGlassActionButton, 'usa-glass-sweep': widgets_glassSweep.defineGlassSweep, 'usa-glass-tabs': widgets_glassTabs.defineGlassTabs, 'usa-glass-badge': widgets_glassBadge.defineGlassBadge, 'usa-glass-slide-confirm': widgets_glassSlideConfirm.defineGlassSlideConfirm, 'usa-glass-card': widgets_glassCard.defineGlassCard, 'usa-glass-slider': widgets_glassSlider.defineGlassSlider, 'usa-glass-switch': widgets_glassSwitch.defineGlassSwitch, 'usa-glass-checkbox': widgets_glassCheckbox.defineGlassCheckbox, 'usa-glass-select': widgets_glassSelect.defineGlassSelect, 'usa-glass-button-group': widgets_glassButtonGroup.defineGlassButtonGroup, 'usa-glass-dropdown': widgets_glassDropdown.defineGlassDropdown, 'usa-glass-popover': widgets_glassPopover.defineGlassPopover, 'usa-glass-menu': widgets_glassMenu.defineGlassMenu, 'usa-glass-search': widgets_glassSearch.defineGlassSearch, 'usa-glass-input': widgets_glassInput.defineGlassInput, 'usa-glass-dialog': widgets_glassDialog.defineGlassDialog, 'usa-glass-accordion': widgets_glassAccordion.defineGlassAccordion, 'usa-glass-toaster': widgets_glassToaster.defineGlassToaster, 'usa-glass-date-reel': widgets_glassDateReel.defineGlassDateReel },
    '17.32': { 'usa-calculator': widgets_calculator.defineCalculator, 'usa-ticket-dispenser': widgets_ticketDispenser.defineTicketDispenser, 'usa-scoreboard': widgets_scoreboard.defineScoreboard, 'usa-stopwatch': widgets_stopwatch.defineStopwatch, 'usa-elevator-panel': widgets_elevatorPanel.defineElevatorPanel, 'usa-vending-machine': widgets_vendingMachine.defineVendingMachine, 'usa-traffic-light': widgets_trafficLight.defineTrafficLight, 'usa-thermostat': widgets_thermostat.defineThermostat, 'usa-tic-tac-toe': widgets_ticTacToe.defineTicTacToe, 'usa-peg-board': widgets_pegBoard.definePegBoard, 'usa-drum-pad': widgets_drumPad.defineDrumPad, 'usa-music-box': widgets_musicBox.defineMusicBox },
    '17.31': { 'usa-piano-keys': widgets_pianoKeys.definePianoKeys, 'usa-abacus': widgets_abacus.defineAbacus, 'usa-combination-lock': widgets_combinationLock.defineCombinationLock, 'usa-balance-scale': widgets_balanceScale.defineBalanceScale, 'usa-gear-train': widgets_gearTrain.defineGearTrain, 'usa-dip-switch': widgets_dipSwitch.defineDipSwitch, 'usa-sliding-puzzle': widgets_slidingPuzzle.defineSlidingPuzzle, 'usa-protractor': widgets_protractor.defineProtractor, 'usa-zipper': widgets_zipper.defineZipper, 'usa-bookshelf': widgets_bookshelf.defineBookshelf, 'usa-chess-clock': widgets_chessClock.defineChessClock, 'usa-spirit-level': widgets_spiritLevel.defineSpiritLevel },
    '17.28': { 'usa-squircle': widgets_squircle.defineSquircle, 'usa-gradient-editor': widgets_gradientEditor.defineGradientEditor, 'usa-tone-curve': widgets_toneCurve.defineToneCurve, 'usa-audio-mixer': widgets_audioMixer.defineAudioMixer, 'usa-contact-sheet': widgets_contactSheet.defineContactSheet, 'usa-storyboard': widgets_storyboard.defineStoryboard },
    '17.27': { 'usa-magnetic-cluster': widgets_magneticCluster.defineMagneticCluster, 'usa-pinch-stage': widgets_pinchStage.definePinchStage, 'usa-softbody-panel': widgets_softbodyPanel.defineSoftbodyPanel, 'usa-liquid-lens': widgets_liquidLens.defineLiquidLens, 'usa-iridescent-surface': widgets_iridescentSurface.defineIridescentSurface, 'usa-product-stage': widgets_productStage.defineProductStage, 'usa-fluid-orb': widgets_fluidOrb.defineFluidOrb, 'usa-ai-stream': widgets_aiStream.defineAiStream, 'usa-generation-queue': widgets_generationQueue.defineGenerationQueue, 'usa-node-canvas': widgets_nodeCanvas.defineNodeCanvas, 'usa-clip-trimmer': widgets_clipTrimmer.defineClipTrimmer, 'usa-contextual-toolbar': widgets_contextualToolbar.defineContextualToolbar, 'usa-turntable': widgets_turntable.defineTurntable },
    '17.26': { 'usa-rotary-dial': widgets_rotaryDial.defineRotaryDial, 'usa-cassette-tape': widgets_cassetteTape.defineCassetteTape, 'usa-polaroid-print': widgets_polaroidPrint.definePolaroidPrint, 'usa-radio-tuner': widgets_radioTuner.defineRadioTuner, 'usa-nixie-tube': widgets_nixieTube.defineNixieTube, 'usa-metronome': widgets_metronome.defineMetronome, 'usa-label-maker': widgets_labelMaker.defineLabelMaker, 'usa-tape-measure': widgets_tapeMeasure.defineTapeMeasure },
    '17.25': { 'usa-newton-cradle': widgets_newtonCradle.defineNewtonCradle, 'usa-snow-globe': widgets_snowGlobe.defineSnowGlobe, 'usa-rubber-stamp': widgets_rubberStamp.defineRubberStamp, 'usa-hourglass': widgets_hourglass.defineHourglass, 'usa-dice-roll': widgets_diceRoll.defineDiceRoll, 'usa-fortune-cookie': widgets_fortuneCookie.defineFortuneCookie, 'usa-sand-rake': widgets_sandRake.defineSandRake, 'usa-tear-pad': widgets_tearPad.defineTearPad },
    '17.24': { 'usa-talk-buddy': widgets_talkBuddy.defineTalkBuddy, 'usa-peek-buddy': widgets_peekBuddy.definePeekBuddy, 'usa-float-bubbles': widgets_floatBubbles.defineFloatBubbles, 'usa-peel-card': widgets_peelCard.definePeelCard, 'usa-tile-toss': widgets_tileToss.defineTileToss, 'usa-mochi-jump': widgets_mochiJump.defineMochiJump, 'usa-twin-title': widgets_twinTitle.defineTwinTitle, 'usa-follow-eyes': widgets_followEyes.defineFollowEyes },
    '17.23': { 'usa-elastic-string': widgets_elasticString.defineElasticString, 'usa-merge-drops': widgets_mergeDrops.defineMergeDrops, 'usa-jelly-cube': widgets_jellyCube.defineJellyCube, 'usa-scrub-wave': widgets_scrubWave.defineScrubWave, 'usa-zoom-slider': widgets_zoomSlider.defineZoomSlider, 'usa-paper-plane': widgets_paperPlane.definePaperPlane, 'usa-bell-toggle': widgets_bellToggle.defineBellToggle, 'usa-tristate-check': widgets_tristateCheck.defineTristateCheck },
    '17.22': { 'usa-ink-switch': widgets_inkSwitch.defineInkSwitch, 'usa-bloom-toggle': widgets_bloomToggle.defineBloomToggle, 'usa-rocker-switch': widgets_rockerSwitch.defineRockerSwitch, 'usa-leaf-tabs': widgets_leafTabs.defineLeafTabs, 'usa-tide-progress': widgets_tideProgress.defineTideProgress, 'usa-pebble-rating': widgets_pebbleRating.definePebbleRating, 'usa-domino-row': widgets_dominoRow.defineDominoRow, 'usa-flip-coin': widgets_flipCoin.defineFlipCoin },
    '17.21': { 'usa-scatter-field': widgets_scatterField.defineScatterField, 'usa-ascii-print': widgets_asciiPrint.defineAsciiPrint, 'usa-dither-gradient': widgets_ditherGradient.defineDitherGradient, 'usa-flashlight-tabs': widgets_flashlightTabs.defineFlashlightTabs, 'usa-edge-glow': widgets_edgeGlow.defineEdgeGlow, 'usa-contents-island': widgets_contentsIsland.defineContentsIsland, 'usa-stretch-dots': widgets_stretchDots.defineStretchDots },
    '17.20': { 'usa-fling-ruler': widgets_flingRuler.defineFlingRuler, 'usa-fling-dial': widgets_flingDial.defineFlingDial, 'usa-spring-grid': widgets_springGrid.defineSpringGrid, 'usa-chat-head': widgets_chatHead.defineChatHead, 'usa-fling-tabs': widgets_flingTabs.defineFlingTabs, 'usa-swing-sign': widgets_swingSign.defineSwingSign },
    '17.19': { 'usa-spring-pip': widgets_springPip.defineSpringPip, 'usa-spring-island': widgets_springIsland.defineSpringIsland, 'usa-spring-peek': widgets_springPeek.defineSpringPeek, 'usa-spring-scrollbar': widgets_springScrollbar.defineSpringScrollbar, 'usa-slide-confirm': widgets_slideConfirm.defineSlideConfirm, 'usa-spring-chain': widgets_springChain.defineSpringChain, 'usa-fling-marquee': widgets_flingMarquee.defineFlingMarquee },
    '17.18': { 'usa-spring-collapse': widgets_springCollapse.defineSpringCollapse, 'usa-read-more': widgets_readMore.defineReadMore, 'usa-spring-sheet': widgets_springSheet.defineSpringSheet, 'usa-spring-pager': widgets_springPager.defineSpringPager, 'usa-elastic-scroll': widgets_elasticScroll.defineElasticScroll, 'usa-spring-stack': widgets_springStack.defineSpringStack },
    '17.17': { 'usa-spring-like': widgets_springLike.defineSpringLike, 'usa-spring-rating': widgets_springRating.defineSpringRating, 'usa-spring-copy': widgets_springCopy.defineSpringCopy, 'usa-spring-tags': widgets_springTags.defineSpringTags, 'usa-spring-code': widgets_springCode.defineSpringCode, 'usa-spring-list': widgets_springList.defineSpringList, 'usa-spring-swipe': widgets_springSwipe.defineSpringSwipe, 'usa-spring-toasts': widgets_springToasts.defineSpringToasts, 'usa-spring-accordion': widgets_springAccordion.defineSpringAccordion, 'usa-spring-counter': widgets_springCounter.defineSpringCounter },
    '17.16': { 'usa-micro': widgets_micro.defineMicro, 'usa-micro-switch': widgets_microSwitch.defineMicroSwitch, 'usa-micro-checkbox': widgets_microCheckbox.defineMicroCheckbox, 'usa-micro-input': widgets_microInput.defineMicroInput, 'usa-micro-button': widgets_microButton.defineMicroButton, 'usa-micro-slider': widgets_microSlider.defineMicroSlider, 'usa-micro-segmented': widgets_microSegmented.defineMicroSegmented, 'usa-micro-stepper': widgets_microStepper.defineMicroStepper },
    '17.15': { 'usa-radial-menu': widgets_radialMenu.defineRadialMenu, 'usa-hover-card': widgets_hoverCard.defineHoverCard, 'usa-toggle-group': widgets_toggleGroup.defineToggleGroup, 'usa-time-picker': widgets_timePicker.defineTimePicker, 'usa-color-swatches': widgets_colorSwatches.defineColorSwatches, 'usa-calendar-strip': widgets_calendarStrip.defineCalendarStrip, 'usa-comparison-table': widgets_comparisonTable.defineComparisonTable, 'usa-radial-bars': widgets_radialBars.defineRadialBars, 'usa-bar-race': widgets_barRace.defineBarRace, 'usa-bullet-chart': widgets_bulletChart.defineBulletChart, 'usa-slope-chart': widgets_slopeChart.defineSlopeChart, 'usa-dot-plot': widgets_dotPlot.defineDotPlot },
    '17.14': { 'usa-icon': widgets_icon.defineIcon, 'usa-icon-picker': widgets_iconPicker.defineIconPicker },
    '17.13': { 'usa-tour': widgets_tour.defineTour, 'usa-signature-pad': widgets_signaturePad.defineSignaturePad, 'usa-wheel-picker': widgets_wheelPicker.defineWheelPicker, 'usa-mention-input': widgets_mentionInput.defineMentionInput, 'usa-emoji-picker': widgets_emojiPicker.defineEmojiPicker, 'usa-comment-thread': widgets_commentThread.defineCommentThread, 'usa-diff-viewer': widgets_diffViewer.defineDiffViewer, 'usa-line-chart': widgets_lineChart.defineLineChart, 'usa-funnel-chart': widgets_funnelChart.defineFunnelChart, 'usa-treemap': widgets_treemap.defineTreemap, 'usa-gantt': widgets_gantt.defineGantt, 'usa-waffle-chart': widgets_waffleChart.defineWaffleChart, 'usa-split-flap': widgets_splitFlap.defineSplitFlap, 'usa-scratch-card': widgets_scratchCard.defineScratchCard, 'usa-page-flip': widgets_pageFlip.definePageFlip, 'usa-circular-text': widgets_circularText.defineCircularText, 'usa-pixel-transition': widgets_pixelTransition.definePixelTransition, 'usa-magnet-lines': widgets_magnetLines.defineMagnetLines, 'usa-text-pressure': widgets_textPressure.defineTextPressure, 'usa-shuffle-grid': widgets_shuffleGrid.defineShuffleGrid },
    '17.12': { 'usa-progress-tabs': widgets_progressTabs.defineProgressTabs, 'usa-code-tabs': widgets_codeTabs.defineCodeTabs, 'usa-helpful-vote': widgets_helpfulVote.defineHelpfulVote, 'usa-share-button': widgets_shareButton.defineShareButton, 'usa-inline-edit': widgets_inlineEdit.defineInlineEdit, 'usa-tag-cloud': widgets_tagCloud.defineTagCloud, 'usa-heatmap': widgets_heatmap.defineHeatmap, 'usa-donut-chart': widgets_donutChart.defineDonutChart, 'usa-sortable-list': widgets_sortableList.defineSortableList, 'usa-zoom-lens': widgets_zoomLens.defineZoomLens, 'usa-rating-bars': widgets_ratingBars.defineRatingBars, 'usa-checklist': widgets_checklist.defineChecklist, 'usa-meteors': widgets_meteors.defineMeteors, 'usa-connect-beam': widgets_connectBeam.defineConnectBeam, 'usa-retro-grid': widgets_retroGrid.defineRetroGrid, 'usa-orbit-rings': widgets_orbitRings.defineOrbitRings, 'usa-letter-swap': widgets_letterSwap.defineLetterSwap, 'usa-ripple-grid': widgets_rippleGrid.defineRippleGrid },
    '17.11': { 'usa-search-bar': widgets_searchBar.defineSearchBar, 'usa-subscribe': widgets_subscribe.defineSubscribe, 'usa-download-button': widgets_downloadButton.defineDownloadButton, 'usa-reveal-footer': widgets_revealFooter.defineRevealFooter, 'usa-shape-divider': widgets_shapeDivider.defineShapeDivider, 'usa-scroll-cue': widgets_scrollCue.defineScrollCue, 'usa-virtual-list': widgets_virtualList.defineVirtualList, 'usa-infinite-scroll': widgets_infiniteScroll.defineInfiniteScroll, 'usa-context-menu': widgets_contextMenu.defineContextMenu, 'usa-split-pane': widgets_splitPane.defineSplitPane, 'usa-desktop-windows': widgets_desktopWindows.defineDesktopWindows, 'usa-stack-slider': widgets_stackSlider.defineStackSlider, 'usa-morph-card': widgets_morphCard.defineMorphCard, 'usa-scroll-zoom': widgets_scrollZoom.defineScrollZoom, 'usa-scroll-bg': widgets_scrollBg.defineScrollBg, 'usa-image-tunnel': widgets_imageTunnel.defineImageTunnel, 'usa-orbit-gallery': widgets_orbitGallery.defineOrbitGallery, 'usa-clothesline': widgets_clothesline.defineClothesline, 'usa-elastic-frame': widgets_elasticFrame.defineElasticFrame, 'usa-border-beam': widgets_borderBeam.defineBorderBeam },
    '17.10': { 'usa-sidebar': widgets_sidebar.defineSidebar, 'usa-scrollspy': widgets_scrollspy.defineScrollspy, 'usa-pricing': widgets_pricing.definePricing, 'usa-announcement-bar': widgets_announcementBar.defineAnnouncementBar, 'usa-sticky-cta': widgets_stickyCta.defineStickyCta, 'usa-bento': widgets_bento.defineBento, 'usa-empty-state': widgets_emptyState.defineEmptyState, 'usa-lightbox': widgets_lightbox.defineLightbox, 'usa-data-table': widgets_dataTable.defineDataTable, 'usa-filter-chips': widgets_filterChips.defineFilterChips, 'usa-hotspots': widgets_hotspots.defineHotspots, 'usa-fan-carousel': widgets_fanCarousel.defineFanCarousel, 'usa-expand-cards': widgets_expandCards.defineExpandCards, 'usa-json-viewer': widgets_jsonViewer.defineJsonViewer, 'usa-scroll-velocity': widgets_scrollVelocity.defineScrollVelocity, 'usa-horizontal-scroll': widgets_horizontalScroll.defineHorizontalScroll, 'usa-image-trail': widgets_imageTrail.defineImageTrail, 'usa-hover-reveal-list': widgets_hoverRevealList.defineHoverRevealList, 'usa-liquid-glass': widgets_liquidGlass.defineLiquidGlass, 'usa-path-motion': widgets_pathMotion.definePathMotion, 'usa-cut-reveal': widgets_cutReveal.defineCutReveal },
    '17.9': { 'usa-eclipse-toggle': widgets_eclipseToggle.defineEclipseToggle, 'usa-hue-orbit': widgets_hueOrbit.defineHueOrbit, 'usa-notch-slider': widgets_notchSlider.defineNotchSlider, 'usa-bulge-volume': widgets_bulgeVolume.defineBulgeVolume, 'usa-copy-button': widgets_copyButton.defineCopyButton, 'usa-tile-relay': widgets_tileRelay.defineTileRelay, 'usa-squish-key': widgets_squishKey.defineSquishKey, 'usa-squish-stepper': widgets_squishStepper.defineSquishStepper, 'usa-analog-stick': widgets_analogStick.defineAnalogStick, 'usa-transfer-button': widgets_transferButton.defineTransferButton, 'usa-six-dot-orbit': widgets_sixDotOrbit.defineSixDotOrbit, 'usa-center-bars': widgets_centerBars.defineCenterBars, 'usa-quarter-ring': widgets_quarterRing.defineQuarterRing, 'usa-triple-pulse': widgets_triplePulse.defineTriplePulse, 'usa-breath-orb': widgets_breathOrb.defineBreathOrb, 'usa-three-dot-bounce': widgets_threeDotBounce.defineThreeDotBounce, 'usa-infinity-loop': widgets_infinityLoop.defineInfinityLoop, 'usa-sweep-lines': widgets_sweepLines.defineSweepLines, 'usa-wifi-signal': widgets_wifiSignal.defineWifiSignal, 'usa-text-reveal': widgets_textReveal.defineTextReveal, 'usa-jelly-button': widgets_jellyButton.defineJellyButton, 'usa-bounce-button': widgets_bounceButton.defineBounceButton, 'usa-tada-button': widgets_tadaButton.defineTadaButton, 'usa-groove-toggle': widgets_grooveToggle.defineGrooveToggle, 'usa-cart-badge': widgets_cartBadge.defineCartBadge, 'usa-chip-input': widgets_chipInput.defineChipInput, 'usa-plan-picker': widgets_planPicker.definePlanPicker, 'usa-align-switch': widgets_alignSwitch.defineAlignSwitch, 'usa-elastic-slider': widgets_elasticSlider.defineElasticSlider, 'usa-code-shake': widgets_codeShake.defineCodeShake, 'usa-strength-meter': widgets_strengthMeter.defineStrengthMeter, 'usa-step-track': widgets_stepTrack.defineStepTrack, 'usa-elastic-accordion': widgets_elasticAccordion.defineElasticAccordion, 'usa-squish-indicator': widgets_squishIndicator.defineSquishIndicator },
    '17.8': { 'usa-lens-stack': widgets_lensStack.defineLensStack, 'usa-iris-diaphragm': widgets_irisDiaphragm.defineIrisDiaphragm, 'usa-contour-relief': widgets_contourRelief.defineContourRelief },
    '17.7': { 'usa-textarea': widgets_textarea.defineTextarea, 'usa-search-field': widgets_searchField.defineSearchField, 'usa-form-stepper': widgets_formStepper.defineFormStepper, 'usa-select': widgets_select.defineSelect, 'usa-combobox': widgets_combobox.defineCombobox, 'usa-multi-select': widgets_multiSelect.defineMultiSelect, 'usa-number-stepper': widgets_numberStepper.defineNumberStepper, 'usa-password': widgets_password.definePassword, 'usa-range-slider': widgets_rangeSlider.defineRangeSlider, 'usa-consent': widgets_consent.defineConsent, 'usa-cta-popup': widgets_ctaPopup.defineCtaPopup, 'usa-validation-summary': widgets_validationSummary.defineValidationSummary },
    '17.6': { 'usa-gravity-well': widgets_gravityWell.defineGravityWell, 'usa-liquid-metal': widgets_liquidMetal.defineLiquidMetal, 'usa-reaction-field': widgets_reactionField.defineReactionField, 'usa-ink-flow': widgets_inkFlow.defineInkFlow, 'usa-fluid-type': widgets_fluidType.defineFluidType, 'usa-magnetic-field': widgets_magneticField.defineMagneticField, 'usa-elastic-mesh': widgets_elasticMesh.defineElasticMesh, 'usa-spring-lab': widgets_springLab.defineSpringLab, 'usa-bezier-lab': widgets_bezierLab.defineBezierLab, 'usa-text-loupe': widgets_textLoupe.defineTextLoupe, 'usa-revision-reveal': widgets_revisionReveal.defineRevisionReveal, 'usa-hold-action': widgets_holdAction.defineHoldAction, 'usa-scrub-number': widgets_scrubNumber.defineScrubNumber },
    '17.5': { 'usa-flight-status': widgets_flightStatus.defineFlightStatus, 'usa-transit-progress': widgets_transitProgress.defineTransitProgress, 'usa-sun-timeline': widgets_sunTimeline.defineSunTimeline, 'usa-delivery-tracker': widgets_deliveryTracker.defineDeliveryTracker, 'usa-glucose-sparkline': widgets_glucoseSparkline.defineGlucoseSparkline, 'usa-coffee-timer': widgets_coffeeTimer.defineCoffeeTimer, 'usa-vital-wave': widgets_vitalWave.defineVitalWave, 'usa-orbit-pass': widgets_orbitPass.defineOrbitPass, 'usa-meter-countdown': widgets_meterCountdown.defineMeterCountdown, 'usa-race-telemetry': widgets_raceTelemetry.defineRaceTelemetry, 'usa-workout-player': widgets_workoutPlayer.defineWorkoutPlayer, 'usa-status-pill': widgets_statusPill.defineStatusPill, 'usa-ride-status': widgets_rideStatus.defineRideStatus, 'usa-route-sparkline': widgets_routeSparkline.defineRouteSparkline, 'usa-activity-wall': widgets_activityWall.defineActivityWall },
    '17.4': { 'usa-luminous-switch': widgets_luminousSwitch.defineLuminousSwitch, 'usa-particle-icon': widgets_particleIcon.defineParticleIcon, 'usa-particle-button': widgets_particleButton.defineParticleButton, 'usa-halo-segmented': widgets_haloSegmented.defineHaloSegmented, 'usa-halo-slider': widgets_haloSlider.defineHaloSlider, 'usa-orbit-progress': widgets_orbitProgress.defineOrbitProgress },
};
/** Every widget tag, in release order. */
const WIDGET_TAGS = /*#__PURE__*/ Object.values(WIDGETS).flatMap((g) => Object.keys(g));
/**
 * Register every widget (or only those of one release, e.g. `'6.2'`). 17.3: `mo-*` is the default name — this turns on
 * the `<mo-*>` names first (`defineMoAliases()`); the `usa-*` names stay registered as deprecated aliases.
 */
function defineWidgets(release) {
    components_mo.defineMoAliases();
    for (const [v, group] of Object.entries(WIDGETS))
        if (!release || release === v)
            for (const [tag, fn] of Object.entries(group))
                fn(tag);
}

exports.defineTextarea = widgets_textarea.defineTextarea;
exports.defineSearchField = widgets_searchField.defineSearchField;
exports.defineFormStepper = widgets_formStepper.defineFormStepper;
exports.defineSelect = widgets_select.defineSelect;
exports.defineCombobox = widgets_combobox.defineCombobox;
exports.defineMultiSelect = widgets_multiSelect.defineMultiSelect;
exports.defineEclipseToggle = widgets_eclipseToggle.defineEclipseToggle;
exports.defineHueOrbit = widgets_hueOrbit.defineHueOrbit;
exports.hueColor = widgets_hueOrbit.hueColor;
exports.defineNotchSlider = widgets_notchSlider.defineNotchSlider;
exports.defineBulgeVolume = widgets_bulgeVolume.defineBulgeVolume;
exports.defineCopyButton = widgets_copyButton.defineCopyButton;
exports.defineTileRelay = widgets_tileRelay.defineTileRelay;
exports.relayOrder = widgets_tileRelay.relayOrder;
exports.defineSquishKey = widgets_squishKey.defineSquishKey;
exports.defineSixDotOrbit = widgets_sixDotOrbit.defineSixDotOrbit;
exports.defineCenterBars = widgets_centerBars.defineCenterBars;
exports.defineQuarterRing = widgets_quarterRing.defineQuarterRing;
exports.defineTriplePulse = widgets_triplePulse.defineTriplePulse;
exports.defineBreathOrb = widgets_breathOrb.defineBreathOrb;
exports.defineThreeDotBounce = widgets_threeDotBounce.defineThreeDotBounce;
exports.defineInfinityLoop = widgets_infinityLoop.defineInfinityLoop;
exports.defineSweepLines = widgets_sweepLines.defineSweepLines;
exports.defineWifiSignal = widgets_wifiSignal.defineWifiSignal;
exports.defineTextReveal = widgets_textReveal.defineTextReveal;
exports.revealPieces = widgets_textReveal.revealPieces;
exports.defineJellyButton = widgets_jellyButton.defineJellyButton;
exports.defineBounceButton = widgets_bounceButton.defineBounceButton;
exports.defineTadaButton = widgets_tadaButton.defineTadaButton;
exports.defineGrooveToggle = widgets_grooveToggle.defineGrooveToggle;
exports.badgeText = widgets_cartBadge.badgeText;
exports.defineCartBadge = widgets_cartBadge.defineCartBadge;
exports.defineChipInput = widgets_chipInput.defineChipInput;
exports.splitChips = widgets_chipInput.splitChips;
exports.definePlanPicker = widgets_planPicker.definePlanPicker;
exports.parsePlans = widgets_planPicker.parsePlans;
exports.ALIGNMENTS = widgets_alignSwitch.ALIGNMENTS;
exports.defineAlignSwitch = widgets_alignSwitch.defineAlignSwitch;
exports.defineElasticSlider = widgets_elasticSlider.defineElasticSlider;
exports.defineCodeShake = widgets_codeShake.defineCodeShake;
exports.digitsOf = widgets_codeShake.digitsOf;
exports.STRENGTH_WORDS = widgets_strengthMeter.STRENGTH_WORDS;
exports.defineStrengthMeter = widgets_strengthMeter.defineStrengthMeter;
exports.passwordScore = widgets_strengthMeter.passwordScore;
exports.defineStepTrack = widgets_stepTrack.defineStepTrack;
exports.defineElasticAccordion = widgets_elasticAccordion.defineElasticAccordion;
exports.defineSquishIndicator = widgets_squishIndicator.defineSquishIndicator;
exports.parseOptions = widgets_squishIndicator.parseOptions;
exports.defineSidebar = widgets_sidebar.defineSidebar;
exports.defineScrollspy = widgets_scrollspy.defineScrollspy;
exports.definePricing = widgets_pricing.definePricing;
exports.defineAnnouncementBar = widgets_announcementBar.defineAnnouncementBar;
exports.defineStickyCta = widgets_stickyCta.defineStickyCta;
exports.defineBento = widgets_bento.defineBento;
exports.EMPTY_ICONS = widgets_emptyState.EMPTY_ICONS;
exports.defineEmptyState = widgets_emptyState.defineEmptyState;
exports.defineLightbox = widgets_lightbox.defineLightbox;
exports.compareKeys = widgets_dataTable.compareKeys;
exports.defineDataTable = widgets_dataTable.defineDataTable;
exports.sortKey = widgets_dataTable.sortKey;
exports.defineFilterChips = widgets_filterChips.defineFilterChips;
exports.defineHotspots = widgets_hotspots.defineHotspots;
exports.defineFanCarousel = widgets_fanCarousel.defineFanCarousel;
exports.fanPose = widgets_fanCarousel.fanPose;
exports.defineExpandCards = widgets_expandCards.defineExpandCards;
exports.defineJsonViewer = widgets_jsonViewer.defineJsonViewer;
exports.jsonPath = widgets_jsonViewer.jsonPath;
exports.defineScrollVelocity = widgets_scrollVelocity.defineScrollVelocity;
exports.velocityAmount = widgets_scrollVelocity.velocityAmount;
exports.defineHorizontalScroll = widgets_horizontalScroll.defineHorizontalScroll;
exports.trackOffset = widgets_horizontalScroll.trackOffset;
exports.defineImageTrail = widgets_imageTrail.defineImageTrail;
exports.defineHoverRevealList = widgets_hoverRevealList.defineHoverRevealList;
exports.defineLiquidGlass = widgets_liquidGlass.defineLiquidGlass;
exports.cleanPathData = widgets_pathMotion.cleanPathData;
exports.definePathMotion = widgets_pathMotion.definePathMotion;
exports.defineCutReveal = widgets_cutReveal.defineCutReveal;
exports.stripClips = widgets_cutReveal.stripClips;
exports.defineSearchBar = widgets_searchBar.defineSearchBar;
exports.matchSuggestions = widgets_searchBar.matchSuggestions;
exports.defineSubscribe = widgets_subscribe.defineSubscribe;
exports.isEmail = widgets_subscribe.isEmail;
exports.defineDownloadButton = widgets_downloadButton.defineDownloadButton;
exports.percentLabel = widgets_downloadButton.percentLabel;
exports.defineRevealFooter = widgets_revealFooter.defineRevealFooter;
exports.riseProgress = widgets_revealFooter.riseProgress;
exports.DIVIDER_SHAPES = widgets_shapeDivider.DIVIDER_SHAPES;
exports.defineShapeDivider = widgets_shapeDivider.defineShapeDivider;
exports.dividerPath = widgets_shapeDivider.dividerPath;
exports.CUE_KINDS = widgets_scrollCue.CUE_KINDS;
exports.defineScrollCue = widgets_scrollCue.defineScrollCue;
exports.defineVirtualList = widgets_virtualList.defineVirtualList;
exports.virtualWindow = widgets_virtualList.virtualWindow;
exports.defineInfiniteScroll = widgets_infiniteScroll.defineInfiniteScroll;
exports.defineContextMenu = widgets_contextMenu.defineContextMenu;
exports.placeMenu = widgets_contextMenu.placeMenu;
exports.clampSplit = widgets_splitPane.clampSplit;
exports.defineSplitPane = widgets_splitPane.defineSplitPane;
exports.clampWindow = widgets_desktopWindows.clampWindow;
exports.defineDesktopWindows = widgets_desktopWindows.defineDesktopWindows;
exports.defineStackSlider = widgets_stackSlider.defineStackSlider;
exports.stackPose = widgets_stackSlider.stackPose;
exports.defineMorphCard = widgets_morphCard.defineMorphCard;
exports.invertRect = widgets_morphCard.invertRect;
exports.defineScrollZoom = widgets_scrollZoom.defineScrollZoom;
exports.zoomAt = widgets_scrollZoom.zoomAt;
exports.defineScrollBg = widgets_scrollBg.defineScrollBg;
exports.sectionAt = widgets_scrollBg.sectionAt;
exports.defineImageTunnel = widgets_imageTunnel.defineImageTunnel;
exports.tunnelPose = widgets_imageTunnel.tunnelPose;
exports.defineOrbitGallery = widgets_orbitGallery.defineOrbitGallery;
exports.frontIndex = widgets_orbitGallery.frontIndex;
exports.ringRadius = widgets_orbitGallery.ringRadius;
exports.defineClothesline = widgets_clothesline.defineClothesline;
exports.sagAt = widgets_clothesline.sagAt;
exports.swingStep = widgets_clothesline.swingStep;
exports.defineElasticFrame = widgets_elasticFrame.defineElasticFrame;
exports.elasticPath = widgets_elasticFrame.elasticPath;
exports.defineBorderBeam = widgets_borderBeam.defineBorderBeam;
exports.defineProgressTabs = widgets_progressTabs.defineProgressTabs;
exports.defineCodeTabs = widgets_codeTabs.defineCodeTabs;
exports.defineHelpfulVote = widgets_helpfulVote.defineHelpfulVote;
exports.SHARE_TARGETS = widgets_shareButton.SHARE_TARGETS;
exports.defineShareButton = widgets_shareButton.defineShareButton;
exports.shareUrl = widgets_shareButton.shareUrl;
exports.defineInlineEdit = widgets_inlineEdit.defineInlineEdit;
exports.defineTagCloud = widgets_tagCloud.defineTagCloud;
exports.tagSize = widgets_tagCloud.tagSize;
exports.defineHeatmap = widgets_heatmap.defineHeatmap;
exports.heatLevel = widgets_heatmap.heatLevel;
exports.defineDonutChart = widgets_donutChart.defineDonutChart;
exports.donutArcs = widgets_donutChart.donutArcs;
exports.defineSortableList = widgets_sortableList.defineSortableList;
exports.dropIndex = widgets_sortableList.dropIndex;
exports.defineZoomLens = widgets_zoomLens.defineZoomLens;
exports.lensOffset = widgets_zoomLens.lensOffset;
exports.defineRatingBars = widgets_ratingBars.defineRatingBars;
exports.ratingSummary = widgets_ratingBars.ratingSummary;
exports.defineChecklist = widgets_checklist.defineChecklist;
exports.ringDash = widgets_checklist.ringDash;
exports.defineMeteors = widgets_meteors.defineMeteors;
exports.meteorAt = widgets_meteors.meteorAt;
exports.beamPath = widgets_connectBeam.beamPath;
exports.defineConnectBeam = widgets_connectBeam.defineConnectBeam;
exports.defineRetroGrid = widgets_retroGrid.defineRetroGrid;
exports.defineOrbitRings = widgets_orbitRings.defineOrbitRings;
exports.orbitAngle = widgets_orbitRings.orbitAngle;
exports.defineLetterSwap = widgets_letterSwap.defineLetterSwap;
exports.defineRippleGrid = widgets_rippleGrid.defineRippleGrid;
exports.rippleAt = widgets_rippleGrid.rippleAt;
exports.defineTour = widgets_tour.defineTour;
exports.defineSignaturePad = widgets_signaturePad.defineSignaturePad;
exports.defineWheelPicker = widgets_wheelPicker.defineWheelPicker;
exports.defineMentionInput = widgets_mentionInput.defineMentionInput;
exports.EMOJI = widgets_emojiPicker.EMOJI;
exports.defineEmojiPicker = widgets_emojiPicker.defineEmojiPicker;
exports.filterEmoji = widgets_emojiPicker.filterEmoji;
exports.defineCommentThread = widgets_commentThread.defineCommentThread;
exports.replyCount = widgets_commentThread.replyCount;
exports.defineDiffViewer = widgets_diffViewer.defineDiffViewer;
exports.defineLineChart = widgets_lineChart.defineLineChart;
exports.parseSeries = widgets_lineChart.parseSeries;
exports.defineFunnelChart = widgets_funnelChart.defineFunnelChart;
exports.defineTreemap = widgets_treemap.defineTreemap;
exports.defineGantt = widgets_gantt.defineGantt;
exports.defineWaffleChart = widgets_waffleChart.defineWaffleChart;
exports.defineSplitFlap = widgets_splitFlap.defineSplitFlap;
exports.clearedShare = widgets_scratchCard.clearedShare;
exports.defineScratchCard = widgets_scratchCard.defineScratchCard;
exports.definePageFlip = widgets_pageFlip.definePageFlip;
exports.turnAngle = widgets_pageFlip.turnAngle;
exports.circlePath = widgets_circularText.circlePath;
exports.defineCircularText = widgets_circularText.defineCircularText;
exports.definePixelTransition = widgets_pixelTransition.definePixelTransition;
exports.defineMagnetLines = widgets_magnetLines.defineMagnetLines;
exports.defineTextPressure = widgets_textPressure.defineTextPressure;
exports.defineShuffleGrid = widgets_shuffleGrid.defineShuffleGrid;
exports.ICONS = widgets_icon.ICONS;
exports.ICON_CATEGORIES = widgets_icon.ICON_CATEGORIES;
exports.ICON_GROUPS = widgets_icon.ICON_GROUPS;
exports.ICON_MOTIONS = widgets_icon.ICON_MOTIONS;
exports.ICON_SVG_ATTRS = widgets_icon.ICON_SVG_ATTRS;
exports.ICON_TRIGGERS = widgets_icon.ICON_TRIGGERS;
exports.defineIcon = widgets_icon.defineIcon;
exports.iconCategory = widgets_icon.iconCategory;
exports.iconElement = widgets_icon.iconElement;
exports.iconNames = widgets_icon.iconNames;
exports.iconParts = widgets_icon.iconParts;
exports.iconSvg = widgets_icon.iconSvg;
exports.searchIcons = widgets_icon.searchIcons;
exports.defineIconPicker = widgets_iconPicker.defineIconPicker;
exports.gridStep = widgets_iconPicker.gridStep;
exports.iconCopyText = widgets_iconPicker.iconCopyText;
exports.defineRadialMenu = widgets_radialMenu.defineRadialMenu;
exports.defineHoverCard = widgets_hoverCard.defineHoverCard;
exports.defineToggleGroup = widgets_toggleGroup.defineToggleGroup;
exports.defineTimePicker = widgets_timePicker.defineTimePicker;
exports.defineColorSwatches = widgets_colorSwatches.defineColorSwatches;
exports.defineCalendarStrip = widgets_calendarStrip.defineCalendarStrip;
exports.defineComparisonTable = widgets_comparisonTable.defineComparisonTable;
exports.defineRadialBars = widgets_radialBars.defineRadialBars;
exports.defineBarRace = widgets_barRace.defineBarRace;
exports.defineBulletChart = widgets_bulletChart.defineBulletChart;
exports.defineSlopeChart = widgets_slopeChart.defineSlopeChart;
exports.defineDotPlot = widgets_dotPlot.defineDotPlot;
exports.defineMicro = widgets_micro.defineMicro;
exports.defineMicroSwitch = widgets_microSwitch.defineMicroSwitch;
exports.defineMicroCheckbox = widgets_microCheckbox.defineMicroCheckbox;
exports.defineMicroInput = widgets_microInput.defineMicroInput;
exports.defineMicroButton = widgets_microButton.defineMicroButton;
exports.defineMicroSlider = widgets_microSlider.defineMicroSlider;
exports.defineMicroSegmented = widgets_microSegmented.defineMicroSegmented;
exports.defineMicroStepper = widgets_microStepper.defineMicroStepper;
exports.defineSpringLike = widgets_springLike.defineSpringLike;
exports.defineSpringRating = widgets_springRating.defineSpringRating;
exports.defineSpringCopy = widgets_springCopy.defineSpringCopy;
exports.defineSpringTags = widgets_springTags.defineSpringTags;
exports.defineSpringCode = widgets_springCode.defineSpringCode;
exports.defineSpringList = widgets_springList.defineSpringList;
exports.defineSpringSwipe = widgets_springSwipe.defineSpringSwipe;
exports.defineSpringToasts = widgets_springToasts.defineSpringToasts;
exports.defineSpringAccordion = widgets_springAccordion.defineSpringAccordion;
exports.defineSpringCounter = widgets_springCounter.defineSpringCounter;
exports.defineSpringCollapse = widgets_springCollapse.defineSpringCollapse;
exports.defineReadMore = widgets_readMore.defineReadMore;
exports.defineSpringSheet = widgets_springSheet.defineSpringSheet;
exports.defineSpringPager = widgets_springPager.defineSpringPager;
exports.defineElasticScroll = widgets_elasticScroll.defineElasticScroll;
exports.defineSpringStack = widgets_springStack.defineSpringStack;
exports.defineSpringPip = widgets_springPip.defineSpringPip;
exports.defineSpringIsland = widgets_springIsland.defineSpringIsland;
exports.defineSpringPeek = widgets_springPeek.defineSpringPeek;
exports.defineSpringScrollbar = widgets_springScrollbar.defineSpringScrollbar;
exports.defineSlideConfirm = widgets_slideConfirm.defineSlideConfirm;
exports.defineSpringChain = widgets_springChain.defineSpringChain;
exports.defineFlingMarquee = widgets_flingMarquee.defineFlingMarquee;
exports.defineFlingRuler = widgets_flingRuler.defineFlingRuler;
exports.defineFlingDial = widgets_flingDial.defineFlingDial;
exports.defineSpringGrid = widgets_springGrid.defineSpringGrid;
exports.defineChatHead = widgets_chatHead.defineChatHead;
exports.defineFlingTabs = widgets_flingTabs.defineFlingTabs;
exports.defineSwingSign = widgets_swingSign.defineSwingSign;
exports.defineAsciiPrint = widgets_asciiPrint.defineAsciiPrint;
exports.defineDitherGradient = widgets_ditherGradient.defineDitherGradient;
exports.defineFlashlightTabs = widgets_flashlightTabs.defineFlashlightTabs;
exports.defineEdgeGlow = widgets_edgeGlow.defineEdgeGlow;
exports.defineContentsIsland = widgets_contentsIsland.defineContentsIsland;
exports.defineStretchDots = widgets_stretchDots.defineStretchDots;
exports.defineInkSwitch = widgets_inkSwitch.defineInkSwitch;
exports.defineBloomToggle = widgets_bloomToggle.defineBloomToggle;
exports.defineRockerSwitch = widgets_rockerSwitch.defineRockerSwitch;
exports.defineLeafTabs = widgets_leafTabs.defineLeafTabs;
exports.defineTideProgress = widgets_tideProgress.defineTideProgress;
exports.definePebbleRating = widgets_pebbleRating.definePebbleRating;
exports.defineDominoRow = widgets_dominoRow.defineDominoRow;
exports.defineFlipCoin = widgets_flipCoin.defineFlipCoin;
exports.defineElasticString = widgets_elasticString.defineElasticString;
exports.defineMergeDrops = widgets_mergeDrops.defineMergeDrops;
exports.defineJellyCube = widgets_jellyCube.defineJellyCube;
exports.defineScrubWave = widgets_scrubWave.defineScrubWave;
exports.defineZoomSlider = widgets_zoomSlider.defineZoomSlider;
exports.definePaperPlane = widgets_paperPlane.definePaperPlane;
exports.defineBellToggle = widgets_bellToggle.defineBellToggle;
exports.defineTristateCheck = widgets_tristateCheck.defineTristateCheck;
exports.defineTalkBuddy = widgets_talkBuddy.defineTalkBuddy;
exports.definePeekBuddy = widgets_peekBuddy.definePeekBuddy;
exports.defineFloatBubbles = widgets_floatBubbles.defineFloatBubbles;
exports.definePeelCard = widgets_peelCard.definePeelCard;
exports.defineTileToss = widgets_tileToss.defineTileToss;
exports.defineMochiJump = widgets_mochiJump.defineMochiJump;
exports.defineTwinTitle = widgets_twinTitle.defineTwinTitle;
exports.defineFollowEyes = widgets_followEyes.defineFollowEyes;
exports.defineNewtonCradle = widgets_newtonCradle.defineNewtonCradle;
exports.defineSnowGlobe = widgets_snowGlobe.defineSnowGlobe;
exports.defineRubberStamp = widgets_rubberStamp.defineRubberStamp;
exports.defineHourglass = widgets_hourglass.defineHourglass;
exports.defineDiceRoll = widgets_diceRoll.defineDiceRoll;
exports.defineFortuneCookie = widgets_fortuneCookie.defineFortuneCookie;
exports.defineSandRake = widgets_sandRake.defineSandRake;
exports.defineTearPad = widgets_tearPad.defineTearPad;
exports.defineRotaryDial = widgets_rotaryDial.defineRotaryDial;
exports.defineCassetteTape = widgets_cassetteTape.defineCassetteTape;
exports.definePolaroidPrint = widgets_polaroidPrint.definePolaroidPrint;
exports.defineRadioTuner = widgets_radioTuner.defineRadioTuner;
exports.defineNixieTube = widgets_nixieTube.defineNixieTube;
exports.defineMetronome = widgets_metronome.defineMetronome;
exports.defineLabelMaker = widgets_labelMaker.defineLabelMaker;
exports.defineTapeMeasure = widgets_tapeMeasure.defineTapeMeasure;
exports.defineMagneticCluster = widgets_magneticCluster.defineMagneticCluster;
exports.definePinchStage = widgets_pinchStage.definePinchStage;
exports.defineSoftbodyPanel = widgets_softbodyPanel.defineSoftbodyPanel;
exports.defineLiquidLens = widgets_liquidLens.defineLiquidLens;
exports.defineIridescentSurface = widgets_iridescentSurface.defineIridescentSurface;
exports.defineProductStage = widgets_productStage.defineProductStage;
exports.defineFluidOrb = widgets_fluidOrb.defineFluidOrb;
exports.defineAiStream = widgets_aiStream.defineAiStream;
exports.defineGenerationQueue = widgets_generationQueue.defineGenerationQueue;
exports.defineNodeCanvas = widgets_nodeCanvas.defineNodeCanvas;
exports.defineClipTrimmer = widgets_clipTrimmer.defineClipTrimmer;
exports.defineContextualToolbar = widgets_contextualToolbar.defineContextualToolbar;
exports.defineTurntable = widgets_turntable.defineTurntable;
exports.defineSquircle = widgets_squircle.defineSquircle;
exports.definePianoKeys = widgets_pianoKeys.definePianoKeys;
exports.defineAbacus = widgets_abacus.defineAbacus;
exports.defineCombinationLock = widgets_combinationLock.defineCombinationLock;
exports.defineBalanceScale = widgets_balanceScale.defineBalanceScale;
exports.defineGearTrain = widgets_gearTrain.defineGearTrain;
exports.defineDipSwitch = widgets_dipSwitch.defineDipSwitch;
exports.defineSlidingPuzzle = widgets_slidingPuzzle.defineSlidingPuzzle;
exports.defineProtractor = widgets_protractor.defineProtractor;
exports.defineZipper = widgets_zipper.defineZipper;
exports.defineBookshelf = widgets_bookshelf.defineBookshelf;
exports.defineChessClock = widgets_chessClock.defineChessClock;
exports.defineSpiritLevel = widgets_spiritLevel.defineSpiritLevel;
exports.defineCalculator = widgets_calculator.defineCalculator;
exports.defineTicketDispenser = widgets_ticketDispenser.defineTicketDispenser;
exports.defineScoreboard = widgets_scoreboard.defineScoreboard;
exports.defineStopwatch = widgets_stopwatch.defineStopwatch;
exports.defineElevatorPanel = widgets_elevatorPanel.defineElevatorPanel;
exports.defineVendingMachine = widgets_vendingMachine.defineVendingMachine;
exports.defineTrafficLight = widgets_trafficLight.defineTrafficLight;
exports.defineThermostat = widgets_thermostat.defineThermostat;
exports.defineTicTacToe = widgets_ticTacToe.defineTicTacToe;
exports.definePegBoard = widgets_pegBoard.definePegBoard;
exports.defineDrumPad = widgets_drumPad.defineDrumPad;
exports.defineMusicBox = widgets_musicBox.defineMusicBox;
exports.CELEBRATE_LEVELS = widgets_celebrate.DEFAULT_LEVELS;
exports.CONFETTI_COLORS = widgets_celebrate.CONFETTI_COLORS;
exports.celebrateBurstPlan = widgets_celebrate.burstPlan;
exports.celebrateColors = widgets_celebrate.parseColors;
exports.celebrateDotLook = widgets_celebrate.dotLook;
exports.celebrateLaunchPiece = widgets_celebrate.launchPiece;
exports.celebrateLevelFor = widgets_celebrate.levelFor;
exports.celebrateLevels = widgets_celebrate.parseLevels;
exports.celebratePieceAlpha = widgets_celebrate.pieceAlpha;
exports.celebratePieceDone = widgets_celebrate.pieceDone;
exports.celebrateRainPiece = widgets_celebrate.rainPiece;
exports.celebrateSeeded = widgets_celebrate.seeded;
exports.celebrateStepPiece = widgets_celebrate.stepPiece;
exports.celebrateSteps = widgets_celebrate.clampSteps;
exports.celebrateValue = widgets_celebrate.clampValue;
exports.defineCelebrate = widgets_celebrate.defineCelebrate;
exports.defineCandle = widgets_candle.defineCandle;
exports.defineLavaLamp = widgets_lavaLamp.defineLavaLamp;
exports.defineBreathGuide = widgets_breathGuide.defineBreathGuide;
exports.defineHeartMonitor = widgets_heartMonitor.defineHeartMonitor;
exports.defineHouseplant = widgets_houseplant.defineHouseplant;
exports.defineWindChime = widgets_windChime.defineWindChime;
exports.defineLighthouse = widgets_lighthouse.defineLighthouse;
exports.defineTeaCup = widgets_teaCup.defineTeaCup;
exports.definePendulumClock = widgets_pendulumClock.definePendulumClock;
exports.defineAquarium = widgets_aquarium.defineAquarium;
exports.defineMoonPhase = widgets_moonPhase.defineMoonPhase;
exports.definePinwheel = widgets_pinwheel.definePinwheel;
exports.definePostageScale = widgets_postageScale.definePostageScale;
exports.defineWaxSeal = widgets_waxSeal.defineWaxSeal;
exports.definePostmark = widgets_postmark.definePostmark;
exports.definePigeonholes = widgets_pigeonholes.definePigeonholes;
exports.definePoBox = widgets_poBox.definePoBox;
exports.defineStampSheet = widgets_stampSheet.defineStampSheet;
exports.defineFrankingMeter = widgets_frankingMeter.defineFrankingMeter;
exports.definePneumaticTube = widgets_pneumaticTube.definePneumaticTube;
exports.defineParcelTwine = widgets_parcelTwine.defineParcelTwine;
exports.defineLetterOpener = widgets_letterOpener.defineLetterOpener;
exports.defineMailBag = widgets_mailBag.defineMailBag;
exports.defineMailSlot = widgets_mailSlot.defineMailSlot;
exports.defineEnlargerTimer = widgets_enlargerTimer.defineEnlargerTimer;
exports.defineSafelight = widgets_safelight.defineSafelight;
exports.defineProcessTrays = widgets_processTrays.defineProcessTrays;
exports.defineFilmAdvance = widgets_filmAdvance.defineFilmAdvance;
exports.defineStepWedge = widgets_stepWedge.defineStepWedge;
exports.defineNegativeCarrier = widgets_negativeCarrier.defineNegativeCarrier;
exports.defineTestStrip = widgets_testStrip.defineTestStrip;
exports.defineLensAperture = widgets_lensAperture.defineLensAperture;
exports.defineChemThermometer = widgets_chemThermometer.defineChemThermometer;
exports.defineEnlargingEasel = widgets_enlargingEasel.defineEnlargingEasel;
exports.definePaperTrimmer = widgets_paperTrimmer.definePaperTrimmer;
exports.definePaperSafe = widgets_paperSafe.definePaperSafe;
exports.defineSewingMachine = widgets_sewingMachine.defineSewingMachine;
exports.defineThreadTension = widgets_threadTension.defineThreadTension;
exports.defineSteamIron = widgets_steamIron.defineSteamIron;
exports.defineBobbinWinder = widgets_bobbinWinder.defineBobbinWinder;
exports.defineSeamGauge = widgets_seamGauge.defineSeamGauge;
exports.defineSizeChart = widgets_sizeChart.defineSizeChart;
exports.defineFabricBolt = widgets_fabricBolt.defineFabricBolt;
exports.defineEmbroideryHoop = widgets_embroideryHoop.defineEmbroideryHoop;
exports.defineKnittingCounter = widgets_knittingCounter.defineKnittingCounter;
exports.defineButtonGauge = widgets_buttonGauge.defineButtonGauge;
exports.defineWatchCrown = widgets_watchCrown.defineWatchCrown;
exports.defineVernierCaliper = widgets_vernierCaliper.defineVernierCaliper;
exports.defineDraftingCompass = widgets_draftingCompass.defineDraftingCompass;
exports.defineSlideRule = widgets_slideRule.defineSlideRule;
exports.defineGrainline = widgets_grainline.defineGrainline;
exports.defineButtonSewing = widgets_buttonSewing.defineButtonSewing;
exports.defineCompass = widgets_compass.defineCompass;
exports.defineBarometer = widgets_barometer.defineBarometer;
exports.defineRainGauge = widgets_rainGauge.defineRainGauge;
exports.defineAnemometer = widgets_anemometer.defineAnemometer;
exports.defineSundial = widgets_sundial.defineSundial;
exports.defineCampfire = widgets_campfire.defineCampfire;
exports.defineStarFinder = widgets_starFinder.defineStarFinder;
exports.defineTrailMap = widgets_trailMap.defineTrailMap;
exports.defineLantern = widgets_lantern.defineLantern;
exports.defineKite = widgets_kite.defineKite;
exports.defineBinoculars = widgets_binoculars.defineBinoculars;
exports.defineFireflyJar = widgets_fireflyJar.defineFireflyJar;
exports.defineGlassFolder = widgets_glassFolder.defineGlassFolder;
exports.defineSandPlayer = widgets_sandPlayer.defineSandPlayer;
exports.defineFrostCard = widgets_frostCard.defineFrostCard;
exports.defineStudioRail = widgets_studioRail.defineStudioRail;
exports.defineFlutedGlass = widgets_flutedGlass.defineFlutedGlass;
exports.defineParticleOrb = widgets_particleOrb.defineParticleOrb;
exports.defineDropControl = widgets_dropControl.defineDropControl;
exports.cablePath = widgets_cableConnect.cablePath;
exports.defineCableConnect = widgets_cableConnect.defineCableConnect;
exports.WARM_MOMENTS = widgets_warmMoment.WARM_MOMENTS;
exports.defineWarmMoment = widgets_warmMoment.defineWarmMoment;
exports.warmName = widgets_warmMoment.warmName;
exports.FLUFF_MOODS = widgets_fluffMascot.FLUFF_MOODS;
exports.defineFluffMascot = widgets_fluffMascot.defineFluffMascot;
exports.fluffMood = widgets_fluffMascot.fluffMood;
exports.furStrokes = widgets_fluffMascot.furStrokes;
exports.defineJellySwitch = widgets_jellySwitch.defineJellySwitch;
exports.defineTickGauge = widgets_tickGauge.defineTickGauge;
exports.definePeelButton = widgets_peelButton.definePeelButton;
exports.defineRefractBar = widgets_refractBar.defineRefractBar;
exports.refractTabs = widgets_refractBar.parseTabs;
exports.GLANCE_CARDS = widgets_glanceCard.GLANCE_CARDS;
exports.defineGlanceCard = widgets_glanceCard.defineGlanceCard;
exports.glanceInfo = widgets_glanceCard.glanceInfo;
exports.glanceName = widgets_glanceCard.glanceName;
exports.defineFlowEdge = widgets_flowEdge.defineFlowEdge;
exports.defineRibbonPlayer = widgets_ribbonPlayer.defineRibbonPlayer;
exports.playerClock = widgets_ribbonPlayer.formatClock;
exports.defineDownloadGlow = widgets_downloadGlow.defineDownloadGlow;
exports.downloadEase = widgets_downloadGlow.downloadEase;
exports.BUNNY_STATES = widgets_bunnyState.BUNNY_STATES;
exports.bunnyState = widgets_bunnyState.bunnyState;
exports.defineBunnyState = widgets_bunnyState.defineBunnyState;
exports.definePawRefresh = widgets_pawRefresh.definePawRefresh;
exports.defineGlassButton = widgets_glassButton.defineGlassButton;
exports.defineGlassActionButton = widgets_glassActionButton.defineGlassActionButton;
exports.defineGlassSweep = widgets_glassSweep.defineGlassSweep;
exports.defineGlassTabs = widgets_glassTabs.defineGlassTabs;
exports.defineGlassBadge = widgets_glassBadge.defineGlassBadge;
exports.defineGlassSlideConfirm = widgets_glassSlideConfirm.defineGlassSlideConfirm;
exports.defineGlassCard = widgets_glassCard.defineGlassCard;
exports.defineGlassSlider = widgets_glassSlider.defineGlassSlider;
exports.defineGlassSwitch = widgets_glassSwitch.defineGlassSwitch;
exports.defineGlassCheckbox = widgets_glassCheckbox.defineGlassCheckbox;
exports.defineGlassSelect = widgets_glassSelect.defineGlassSelect;
exports.defineGlassButtonGroup = widgets_glassButtonGroup.defineGlassButtonGroup;
exports.defineGlassDropdown = widgets_glassDropdown.defineGlassDropdown;
exports.defineGlassPopover = widgets_glassPopover.defineGlassPopover;
exports.defineGlassMenu = widgets_glassMenu.defineGlassMenu;
exports.glassFillMenu = widgets_glassMenu.fillMenu;
exports.defineGlassSearch = widgets_glassSearch.defineGlassSearch;
exports.defineGlassInput = widgets_glassInput.defineGlassInput;
exports.defineGlassDialog = widgets_glassDialog.defineGlassDialog;
exports.defineGlassAccordion = widgets_glassAccordion.defineGlassAccordion;
exports.defineGlassToaster = widgets_glassToaster.defineGlassToaster;
exports.glassToast = widgets_glassToaster.glassToast;
exports.defineGlassDateReel = widgets_glassDateReel.defineGlassDateReel;
exports.defineLineLoop = widgets_lineLoop.defineLineLoop;
exports.LIGHT_LOADERS = widgets_lightLoader.LIGHT_LOADERS;
exports.LIGHT_TINTS = widgets_lightLoader.LIGHT_TINTS;
exports.defineLightLoader = widgets_lightLoader.defineLightLoader;
exports.lightAt = widgets_lightLoader.lightAt;
exports.lightGlowFor = widgets_lightLoader.glowFor;
exports.lightLoaderCaption = widgets_lightLoader.lightLoaderCaption;
exports.lightLoaderName = widgets_lightLoader.lightLoaderName;
exports.lightLoaderWires = widgets_lightLoader.lightLoaderWires;
exports.lightProject = widgets_lightLoader.project;
exports.lightTint = widgets_lightLoader.lightTint;
exports.lightTurn3 = widgets_lightLoader.turn3;
exports.PIXEL_STATES = widgets_pixelStatus.PIXEL_STATES;
exports.definePixelStatus = widgets_pixelStatus.definePixelStatus;
exports.pixelFrame = widgets_pixelStatus.pixelFrame;
exports.pixelState = widgets_pixelStatus.pixelState;
exports.pixelWord = widgets_pixelStatus.pixelWord;
exports.defineAgentRun = widgets_agentRun.defineAgentRun;
exports.defineDotMatrixGen = widgets_dotMatrixGen.defineDotMatrixGen;
exports.defineAgentDesk = widgets_agentDesk.defineAgentDesk;
exports.parseDeskTasks = widgets_agentDesk.parseDeskTasks;
exports.MOMENT_DARK = widgets_momentGrid.MOMENT_DARK;
exports.MOMENT_LIGHT = widgets_momentGrid.MOMENT_LIGHT;
exports.MOMENT_TILES = widgets_momentGrid.MOMENT_TILES;
exports.defineMomentGrid = widgets_momentGrid.defineMomentGrid;
exports.defineMomentTile = widgets_momentGrid.defineMomentTile;
exports.drawMoment = widgets_momentGrid.drawMoment;
exports.momentInfo = widgets_momentGrid.momentInfo;
exports.momentName = widgets_momentGrid.momentName;
exports.LIGHT_STUDIES = widgets_lightStudy.LIGHT_STUDIES;
exports.defineLightStudy = widgets_lightStudy.defineLightStudy;
exports.defineGradientEditor = widgets_gradientEditor.defineGradientEditor;
exports.defineToneCurve = widgets_toneCurve.defineToneCurve;
exports.defineAudioMixer = widgets_audioMixer.defineAudioMixer;
exports.defineContactSheet = widgets_contactSheet.defineContactSheet;
exports.defineStoryboard = widgets_storyboard.defineStoryboard;
exports.SCATTER_MAX_COLUMNS = widgets_scatterField.SCATTER_MAX_COLUMNS;
exports.bodyAtRest = widgets_scatterField.bodyAtRest;
exports.defineScatterField = widgets_scatterField.defineScatterField;
exports.repelOffset = widgets_scatterField.repelOffset;
exports.scatterColumns = widgets_scatterField.scatterColumns;
exports.scatterTilt = widgets_scatterField.scatterTilt;
exports.settleStep = widgets_scatterField.settleStep;
exports.shockKick = widgets_scatterField.shockKick;
exports.defineSquishStepper = widgets_squishStepper.defineSquishStepper;
exports.deadZone = widgets_analogStick.deadZone;
exports.defineAnalogStick = widgets_analogStick.defineAnalogStick;
exports.defineTransferButton = widgets_transferButton.defineTransferButton;
exports.defineLensStack = widgets_lensStack.defineLensStack;
exports.defineIrisDiaphragm = widgets_irisDiaphragm.defineIrisDiaphragm;
exports.defineContourRelief = widgets_contourRelief.defineContourRelief;
exports.defineNumberStepper = widgets_numberStepper.defineNumberStepper;
exports.definePassword = widgets_password.definePassword;
exports.defineRangeSlider = widgets_rangeSlider.defineRangeSlider;
exports.defineConsent = widgets_consent.defineConsent;
exports.defineCtaPopup = widgets_ctaPopup.defineCtaPopup;
exports.defineValidationSummary = widgets_validationSummary.defineValidationSummary;
exports.CAROUSEL_EFFECTS = widgets_carousel.CAROUSEL_EFFECTS;
exports.defineCarousel = widgets_carousel.defineCarousel;
exports.TAB_INDICATORS = widgets_tabBar.TAB_INDICATORS;
exports.defineTabBar = widgets_tabBar.defineTabBar;
exports.defineDisclosure = widgets_disclosure.defineDisclosure;
exports.defineStories = widgets_stories.defineStories;
exports.TOAST_POSITIONS = widgets_toastStack.TOAST_POSITIONS;
exports.defineToastStack = widgets_toastStack.defineToastStack;
exports.stackToast = widgets_toastStack.stackToast;
exports.MODAL_EFFECTS = widgets_modal.MODAL_EFFECTS;
exports.SHEET_SIDES = widgets_modal.SHEET_SIDES;
exports.defineModal = widgets_modal.defineModal;
exports.defineSheet = widgets_modal.defineSheet;
exports.MENU_EFFECTS = widgets_menu.MENU_EFFECTS;
exports.defineMenu = widgets_menu.defineMenu;
exports.PROGRESS_VARIANTS = widgets_odometer.PROGRESS_VARIANTS;
exports.defineOdometer = widgets_odometer.defineOdometer;
exports.defineProgressRing = widgets_odometer.defineProgressRing;
exports.SKELETON_VARIANTS = widgets_skeletonReveal.SKELETON_VARIANTS;
exports.defineSkeletonReveal = widgets_skeletonReveal.defineSkeletonReveal;
exports.defineStarRating = widgets_starRating.defineStarRating;
exports.defineMilestones = widgets_milestones.defineMilestones;
exports.defineMasonryFlow = widgets_masonryFlow.defineMasonryFlow;
exports.defineCompare = widgets_compare.defineCompare;
exports.defineCubeGallery = widgets_cubeGallery.defineCubeGallery;
exports.defineDock = widgets_dock.defineDock;
exports.NAV_INDICATORS = widgets_navMorph.NAV_INDICATORS;
exports.defineNavMorph = widgets_navMorph.defineNavMorph;
exports.TOGGLE_VARIANTS = widgets_menuToggle.TOGGLE_VARIANTS;
exports.defineMenuToggle = widgets_menuToggle.defineMenuToggle;
exports.TIP_PLACEMENTS = widgets_tip.TIP_PLACEMENTS;
exports.defineTip = widgets_tip.defineTip;
exports.defineStepper = widgets_stepper.defineStepper;
exports.definePagination = widgets_pagination.definePagination;
exports.pageWindow = widgets_pagination.pageWindow;
exports.SEGMENTED_VARIANTS = widgets_segmented.SEGMENTED_VARIANTS;
exports.defineSegmented = widgets_segmented.defineSegmented;
exports.SWITCH_VARIANTS = widgets_switch.SWITCH_VARIANTS;
exports.defineSwitch = widgets_switch.defineSwitch;
exports.defineKanban = widgets_kanban.defineKanban;
exports.defineSwipeDeck = widgets_swipeDeck.defineSwipeDeck;
exports.WEATHER_CONDITIONS = widgets_weatherCard.WEATHER_CONDITIONS;
exports.defineWeatherCard = widgets_weatherCard.defineWeatherCard;
exports.definePullCord = widgets_pullCord.definePullCord;
exports.defineDatePicker = widgets_datePicker.defineDatePicker;
exports.monthGrid = widgets_datePicker.monthGrid;
exports.parseISODate = widgets_datePicker.parseISODate;
exports.defineColorPicker = widgets_colorPicker.defineColorPicker;
exports.hexToHsv = widgets_colorPicker.hexToHsv;
exports.hsvToHex = widgets_colorPicker.hsvToHex;
exports.defineFileDrop = widgets_fileDrop.defineFileDrop;
exports.defineKeyframeEditor = widgets_keyframeEditor.defineKeyframeEditor;
exports.defineMusicPlayer = widgets_musicPlayer.defineMusicPlayer;
exports.defineVolumeKnob = widgets_volumeKnob.defineVolumeKnob;
exports.EQ_PRESETS = widgets_equalizer.EQ_PRESETS;
exports.defineEqualizer = widgets_equalizer.defineEqualizer;
exports.defineLyrics = widgets_lyrics.defineLyrics;
exports.parseLRC = widgets_lyrics.parseLRC;
exports.defineBarChart = widgets_barChart.defineBarChart;
exports.defineGauge = widgets_gauge.defineGauge;
exports.SPARK_VARIANTS = widgets_sparkline.SPARK_VARIANTS;
exports.defineSparkline = widgets_sparkline.defineSparkline;
exports.sparkPoints = widgets_sparkline.sparkPoints;
exports.defineKpi = widgets_kpi.defineKpi;
exports.defineAddToCart = widgets_addToCart.defineAddToCart;
exports.cartTotal = widgets_cartDrawer.cartTotal;
exports.defineCartDrawer = widgets_cartDrawer.defineCartDrawer;
exports.defineProductGallery = widgets_productGallery.defineProductGallery;
exports.wrapIndex = widgets_productGallery.wrapIndex;
exports.defineCountdown = widgets_countdown.defineCountdown;
exports.splitTime = widgets_countdown.splitTime;
exports.defineMessageList = widgets_messageList.defineMessageList;
exports.defineReactions = widgets_reactions.defineReactions;
exports.parseReactions = widgets_reactions.parseReactions;
exports.defineNotificationBell = widgets_notificationBell.defineNotificationBell;
exports.PRESENCE_STATES = widgets_presence.PRESENCE_STATES;
exports.definePresence = widgets_presence.definePresence;
exports.initials = widgets_presence.initials;
exports.defineLeaderboard = widgets_leaderboard.defineLeaderboard;
exports.rankRows = widgets_leaderboard.rankRows;
exports.defineXpBar = widgets_xpBar.defineXpBar;
exports.levelFor = widgets_xpBar.levelFor;
exports.badgeProgress = widgets_badgeWall.badgeProgress;
exports.defineBadgeWall = widgets_badgeWall.defineBadgeWall;
exports.definePrizeWheel = widgets_prizeWheel.definePrizeWheel;
exports.wheelAngle = widgets_prizeWheel.wheelAngle;
exports.defineGlobe = widgets_globe.defineGlobe;
exports.parseMarkers = widgets_globe.parseMarkers;
exports.project = widgets_globe.project;
exports.defineLocationCard = widgets_locationCard.defineLocationCard;
exports.formatDistance = widgets_locationCard.formatDistance;
exports.haversine = widgets_locationCard.haversine;
exports.defineField = widgets_field.defineField;
exports.passwordStrength = widgets_field.passwordStrength;
exports.defineOtp = widgets_otp.defineOtp;
exports.sanitizeCode = widgets_otp.sanitizeCode;
exports.defineUploadProgress = widgets_uploadProgress.defineUploadProgress;
exports.formatBytes = widgets_uploadProgress.formatBytes;
exports.defineChatComposer = widgets_chatComposer.defineChatComposer;
exports.defineSuggestionChips = widgets_suggestionChips.defineSuggestionChips;
exports.parseChips = widgets_suggestionChips.parseChips;
exports.defineVoiceButton = widgets_voiceButton.defineVoiceButton;
exports.waveBars = widgets_voiceButton.waveBars;
exports.defineCommandPalette = widgets_commandPalette.defineCommandPalette;
exports.fuzzyMatch = widgets_commandPalette.fuzzyMatch;
exports.keyLabels = widgets_commandPalette.keyLabels;
exports.matchesKeys = widgets_commandPalette.matchesKeys;
exports.defineShortcut = widgets_shortcut.defineShortcut;
exports.defineClockControl = widgets_clockControl.defineClockControl;
exports.defineHydrate = widgets_hydrate.defineHydrate;
exports.defineRedEnvelope = widgets_redEnvelope.defineRedEnvelope;
exports.FESTIVAL_THEMES = widgets_festivalBanner.FESTIVAL_THEMES;
exports.defineFestivalBanner = widgets_festivalBanner.defineFestivalBanner;
exports.defineTerminal = widgets_terminal.defineTerminal;
exports.RETRO_VARIANTS = widgets_retroButton.RETRO_VARIANTS;
exports.defineRetroButton = widgets_retroButton.defineRetroButton;
exports.defineOrganicCard = widgets_organicCard.defineOrganicCard;
exports.defineLiquidNav = widgets_liquidNav.defineLiquidNav;
exports.defineHudPanel = widgets_hudPanel.defineHudPanel;
exports.defineRadar = widgets_radar.defineRadar;
exports.parseTargets = widgets_radar.parseTargets;
exports.defineStickyWall = widgets_stickyWall.defineStickyWall;
exports.defineSketchChart = widgets_sketchChart.defineSketchChart;
exports.defineThemeSwitcher = widgets_themeSwitcher.defineThemeSwitcher;
exports.defineThemeSurface = widgets_themeSurface.defineThemeSurface;
exports.defineGyroCard = widgets_gyroCard.defineGyroCard;
exports.defineGestureSticker = widgets_gestureSticker.defineGestureSticker;
exports.definePanorama = widgets_panorama.definePanorama;
exports.defineSpatialCard = widgets_spatialCard.defineSpatialCard;
exports.defineCodeExport = widgets_codeExport.defineCodeExport;
exports.describeComponent = widgets_codeExport.describeComponent;
exports.exportComponent = widgets_codeExport.exportComponent;
exports.definePropPanel = widgets_propPanel.definePropPanel;
exports.parseProps = widgets_propPanel.parseProps;
exports.defineMotion = widgets_motion.defineMotion;
exports.definePluginStore = widgets_pluginStore.definePluginStore;
exports.defineChapterNav = widgets_chapterNav.defineChapterNav;
exports.defineScene = widgets_scene.defineScene;
exports.defineLottie = widgets_lottie.defineLottie;
exports.LOTTIE_ICONS = widgets_lottieIcon.LOTTIE_ICONS;
exports.defineLottieIcon = widgets_lottieIcon.defineLottieIcon;
exports.defineGenArt = widgets_genArt.defineGenArt;
exports.backgroundCss = widgets_bgGenerator.backgroundCss;
exports.defineBgGenerator = widgets_bgGenerator.defineBgGenerator;
exports.defineVideoCard = widgets_videoCard.defineVideoCard;
exports.defineHeroVideo = widgets_heroVideo.defineHeroVideo;
exports.defineMotionPrefs = widgets_motionPrefs.defineMotionPrefs;
exports.definePauseAll = widgets_pauseAll.definePauseAll;
exports.definePerfMonitor = widgets_perfMonitor.definePerfMonitor;
exports.WORKER_SCENES = widgets_workerCanvas.WORKER_SCENES;
exports.WORKER_SCENE_FNS = widgets_workerCanvas.WORKER_SCENE_FNS;
exports.defineWorkerCanvas = widgets_workerCanvas.defineWorkerCanvas;
exports.defineMotionSpec = widgets_motionSpec.defineMotionSpec;
exports.defineNativePreview = widgets_nativePreview.defineNativePreview;
exports.definePluginCard = widgets_pluginCard.definePluginCard;
exports.defineInstallButton = widgets_installButton.defineInstallButton;
exports.defineScrollScene = widgets_scrollScene.defineScrollScene;
exports.parseScrub = widgets_scrollScene.parseScrub;
exports.defineMotionInspector = widgets_motionInspector.defineMotionInspector;
exports.defineRouteTransition = widgets_routeTransition.defineRouteTransition;
exports.defineTextSplitter = widgets_textSplitter.defineTextSplitter;
exports.defineScrollRing = widgets_scrollRing.defineScrollRing;
exports.defineParallaxLayers = widgets_parallaxLayers.defineParallaxLayers;
exports.defineSmoothScroll = widgets_smoothScroll.defineSmoothScroll;
exports.defineGlScene = widgets_glScene.defineGlScene;
exports.PARTICLE_DRAW_WGSL = widgets_gpuParticles.PARTICLE_DRAW_WGSL;
exports.PARTICLE_SIM_WGSL = widgets_gpuParticles.PARTICLE_SIM_WGSL;
exports.defineGpuParticles = widgets_gpuParticles.defineGpuParticles;
exports.BACKDROP_PRESETS = widgets_shaderBackdrop.BACKDROP_PRESETS;
exports.POST_PASSES = widgets_shaderBackdrop.POST_PASSES;
exports.defineShaderBackdrop = widgets_shaderBackdrop.defineShaderBackdrop;
exports.defineLottiePlayer = widgets_lottiePlayer.defineLottiePlayer;
exports.RIVE_CDN = widgets_rive.RIVE_CDN;
exports.RIVE_PEER = widgets_rive.RIVE_PEER;
exports.defineRive = widgets_rive.defineRive;
exports.loadRiveRuntime = widgets_rive.loadRiveRuntime;
exports.provideRiveRuntime = widgets_rive.provideRiveRuntime;
exports.defineTokenEditor = widgets_tokenEditor.defineTokenEditor;
exports.PHYSICS_PRESETS = widgets_physicsPlayground.PHYSICS_PRESETS;
exports.definePhysicsPlayground = widgets_physicsPlayground.definePhysicsPlayground;
exports.defineFileTree = widgets_fileTree.defineFileTree;
exports.defineDownloadMenu = widgets_downloadMenu.defineDownloadMenu;
exports.defineTitleSequence = widgets_titleSequence.defineTitleSequence;
exports.defineMotionPrompt = widgets_motionPrompt.defineMotionPrompt;
exports.defineMegaMenu = widgets_megaMenu.defineMegaMenu;
exports.defineNavFlyout = widgets_megaMenu.defineNavFlyout;
exports.defineFullscreenMenu = widgets_fullscreenMenu.defineFullscreenMenu;
exports.defineBreadcrumbs = widgets_breadcrumbs.defineBreadcrumbs;
exports.defineGravityWell = widgets_gravityWell.defineGravityWell;
exports.defineLiquidMetal = widgets_liquidMetal.defineLiquidMetal;
exports.defineReactionField = widgets_reactionField.defineReactionField;
exports.defineInkFlow = widgets_inkFlow.defineInkFlow;
exports.defineFluidType = widgets_fluidType.defineFluidType;
exports.defineMagneticField = widgets_magneticField.defineMagneticField;
exports.defineElasticMesh = widgets_elasticMesh.defineElasticMesh;
exports.defineSpringLab = widgets_springLab.defineSpringLab;
exports.defineBezierLab = widgets_bezierLab.defineBezierLab;
exports.defineTextLoupe = widgets_textLoupe.defineTextLoupe;
exports.defineRevisionReveal = widgets_revisionReveal.defineRevisionReveal;
exports.defineHoldAction = widgets_holdAction.defineHoldAction;
exports.defineScrubNumber = widgets_scrubNumber.defineScrubNumber;
exports.defineFlightStatus = widgets_flightStatus.defineFlightStatus;
exports.defineTransitProgress = widgets_transitProgress.defineTransitProgress;
exports.defineSunTimeline = widgets_sunTimeline.defineSunTimeline;
exports.defineDeliveryTracker = widgets_deliveryTracker.defineDeliveryTracker;
exports.defineGlucoseSparkline = widgets_glucoseSparkline.defineGlucoseSparkline;
exports.defineCoffeeTimer = widgets_coffeeTimer.defineCoffeeTimer;
exports.defineVitalWave = widgets_vitalWave.defineVitalWave;
exports.defineOrbitPass = widgets_orbitPass.defineOrbitPass;
exports.defineMeterCountdown = widgets_meterCountdown.defineMeterCountdown;
exports.defineRaceTelemetry = widgets_raceTelemetry.defineRaceTelemetry;
exports.defineWorkoutPlayer = widgets_workoutPlayer.defineWorkoutPlayer;
exports.defineStatusPill = widgets_statusPill.defineStatusPill;
exports.defineRideStatus = widgets_rideStatus.defineRideStatus;
exports.defineRouteSparkline = widgets_routeSparkline.defineRouteSparkline;
exports.defineActivityWall = widgets_activityWall.defineActivityWall;
exports.defineLuminousSwitch = widgets_luminousSwitch.defineLuminousSwitch;
exports.defineParticleIcon = widgets_particleIcon.defineParticleIcon;
exports.defineParticleButton = widgets_particleButton.defineParticleButton;
exports.defineHaloSegmented = widgets_haloSegmented.defineHaloSegmented;
exports.defineHaloSlider = widgets_haloSlider.defineHaloSlider;
exports.defineOrbitProgress = widgets_orbitProgress.defineOrbitProgress;
exports.cairn = momentsKit22.cairn;
exports.coinRotation = momentsKit22.coinRotation;
exports.coinSide = momentsKit22.coinSide;
exports.coverRadius = momentsKit22.coverRadius;
exports.dominoDelay = momentsKit22.dominoDelay;
exports.dominoLean = momentsKit22.dominoLean;
exports.dominoRest = momentsKit22.dominoRest;
exports.leafTurn = momentsKit22.leafTurn;
exports.parseSide = momentsKit22.parseSide;
exports.petalPose = momentsKit22.petalPose;
exports.slosh = momentsKit22.slosh;
exports.splashes = momentsKit22.splashes;
exports.stepRating = momentsKit22.stepRating;
exports.tideLevel = momentsKit22.tideLevel;
exports.wavePath = momentsKit22.wavePath;
exports.bellBadge = momentsKit23.bellBadge;
exports.bellSwing = momentsKit23.bellSwing;
exports.clockTime = momentsKit23.clockTime;
exports.dropPull = momentsKit23.dropPull;
exports.dropsMerge = momentsKit23.dropsMerge;
exports.groupState = momentsKit23.groupState;
exports.jellyLeash = momentsKit23.jellyLeash;
exports.jellyStretch = momentsKit23.jellyStretch;
exports.jellyTransform = momentsKit23.jellyTransform;
exports.markPoints = momentsKit23.markPoints;
exports.mergedRadius = momentsKit23.mergedRadius;
exports.parsePeaks = momentsKit23.parsePeaks;
exports.planeFlight = momentsKit23.planeFlight;
exports.pluckBend = momentsKit23.pluckBend;
exports.pressParent = momentsKit23.pressParent;
exports.stringFreq = momentsKit23.stringFreq;
exports.stringPath = momentsKit23.stringPath;
exports.stringSwing = momentsKit23.stringSwing;
exports.swell = momentsKit23.swell;
exports.swingPath = momentsKit23.swingPath;
exports.tickLift = momentsKit23.tickLift;
exports.wavePeaks = momentsKit23.wavePeaks;
exports.zoomText = momentsKit23.zoomText;
exports.PEEK_EDGES = toyKit24.PEEK_EDGES;
exports.PEEL_CORNERS = toyKit24.PEEL_CORNERS;
exports.blinkGap = toyKit24.blinkGap;
exports.bubbleDrift = toyKit24.bubbleDrift;
exports.dropFall = toyKit24.dropFall;
exports.jumpHeight = toyKit24.jumpHeight;
exports.letterDelay = toyKit24.letterDelay;
exports.lidAt = toyKit24.lidAt;
exports.lookAt = toyKit24.lookAt;
exports.mochiCharge = toyKit24.mochiCharge;
exports.mochiHop = toyKit24.mochiHop;
exports.nextLine = toyKit24.nextLine;
exports.parseLines = toyKit24.parseLines;
exports.peekEdge = toyKit24.peekEdge;
exports.peekTransform = toyKit24.peekTransform;
exports.peelCorner = toyKit24.peelCorner;
exports.peelDrag = toyKit24.peelDrag;
exports.peelShapes = toyKit24.peelShapes;
exports.squash = toyKit24.squash;
exports.tossRest = toyKit24.tossRest;
exports.tossStart = toyKit24.tossStart;
exports.tossStep = toyKit24.tossStep;
exports.twinShift = toyKit24.twinShift;
exports.typedCount = toyKit24.typedCount;
exports.toyFace = toyFace.toyFace;
exports.FOLDER_PHOTOS = scenes18.FOLDER_PHOTOS;
exports.ORB_STAGES = scenes18.ORB_STAGES;
exports.ORB_WORDS = scenes18.ORB_WORDS;
exports.fibSphere = scenes18.fibSphere;
exports.fluteShade = scenes18.fluteShade;
exports.fluteShift = scenes18.fluteShift;
exports.folderFan = scenes18.folderFan;
exports.folderTone = scenes18.folderTone;
exports.frostBranch = scenes18.frostBranch;
exports.hourLabel = scenes18.hourLabel;
exports.iceWord = scenes18.iceWord;
exports.orbPoint = scenes18.orbPoint;
exports.orbStage = scenes18.orbStage;
exports.parseClock = scenes18.parseClock;
exports.parseFrostSeries = scenes18.parseSeries;
exports.parseProjects = scenes18.parseProjects;
exports.parseQueue = scenes18.parseQueue;
exports.parseRail = scenes18.parseRail;
exports.railKey = scenes18.railKey;
exports.sandRings = scenes18.sandRings;
exports.sceneClock = scenes18.clock;
exports.seriesAt = scenes18.seriesAt;
exports.seriesPath = scenes18.seriesPath;
exports.stageAfter = scenes18.stageAfter;
exports.SYNODIC = quietKit34.SYNODIC;
exports.TEAS = quietKit34.TEAS;
exports.angleFrom = quietKit34.angleFrom;
exports.breathDepthOf = quietKit34.breathDepthOf;
exports.chimeStep = quietKit34.chimeStep;
exports.clockAngles = quietKit34.clockAngles;
exports.clockPendulumAngle = quietKit34.pendulumAngle;
exports.crossedTubes = quietKit34.crossedTubes;
exports.ecgAt = quietKit34.ecgAt;
exports.fishStep = quietKit34.fishStep;
exports.flameLean = quietKit34.flameLean;
exports.flickSpeed = quietKit34.flickSpeed;
exports.guideAt = quietKit34.guideAt;
exports.heartAlarm = quietKit34.heartAlarm;
exports.heartBeatMs = quietKit34.beatMs;
exports.lavaInit = quietKit34.lavaInit;
exports.lavaStep = quietKit34.lavaStep;
exports.leafDroop = quietKit34.leafDroop;
exports.lightOn = quietKit34.lightOn;
exports.lightWords = quietKit34.lightWords;
exports.linkQuietBreath = quietKit34.linkQuietBreath;
exports.moonAge = quietKit34.moonAge;
exports.moonLit = quietKit34.moonLit;
exports.moonPhaseName = quietKit34.moonPhaseName;
exports.moonShadePath = quietKit34.moonShadePath;
exports.nextMoon = quietKit34.nextMoon;
exports.pageBreath = quietKit34.pageBreath;
exports.parseBreathPattern = quietKit34.parseBreathPattern;
exports.parseChimes = quietKit34.parseChimes;
exports.parseClockTime = quietKit34.parseClockTime;
exports.parseLight = quietKit34.parseLight;
exports.quietBreathAt = quietKit34.quietBreathAt;
exports.quietBreathMode = quietKit34.quietBreathMode;
exports.quietSeeded = quietKit34.quietSeeded;
exports.rpmOf = quietKit34.rpmOf;
exports.sipWord = quietKit34.sipWord;
exports.soilAfter = quietKit34.soilAfter;
exports.soilWord = quietKit34.soilWord;
exports.spinDecay = quietKit34.spinDecay;
exports.steamLevel = quietKit34.steamLevel;
exports.steepShade = quietKit34.steepShade;
exports.strikeCount = quietKit34.strikeCount;
exports.teaTemp = quietKit34.teaTemp;
exports.waxAfter = quietKit34.waxAfter;
exports.sweepFrom = actionButton.sweepFrom;
exports.sweepPage = actionButton.sweepPage;
exports.SWEEP_PALETTES = glassKit33.SWEEP_PALETTES;
exports.glassFormatReel = glassKit33.formatReel;
exports.glassLensSample = glassKit33.lensSample;
exports.glassMatchScore = glassKit33.matchScore;
exports.glassOptions = glassKit33.parseOptions;
exports.glassParseReel = glassKit33.parseReel;
exports.glassPlace = glassKit33.placePanel;
exports.glassSearchLayers = glassKit33.searchLayers;
exports.glassStackLook = glassKit33.stackLook;
exports.glassSwipeDismiss = glassKit33.swipeDismiss;
exports.sweepColors = glassKit33.sweepColors;
exports.sweepPolygon = glassKit33.sweepPolygon;
exports.LINE_LOOPS = lineLoops18.LINE_LOOPS;
exports.LOOP_BREATH = lineLoops18.LOOP_BREATH;
exports.lineLoopCaption = lineLoops18.lineLoopCaption;
exports.lineLoopMarkup = lineLoops18.lineLoopMarkup;
exports.lineLoopName = lineLoops18.lineLoopName;
exports.lineLoopSvg = lineLoops18.lineLoopSvg;
exports.loopDelay = lineLoops18.loopDelay;
exports.loopPeriod = lineLoops18.loopPeriod;
exports.AGENT_STAGES = agentKit18.DEFAULT_STAGES;
exports.GEN_STAGES = agentKit18.GEN_STAGES;
exports.MATRIX_SCENES = agentKit18.MATRIX_SCENES;
exports.agentSeconds = agentKit18.formatSeconds;
exports.agentSeeded = agentKit18.seeded;
exports.agentStageAt = agentKit18.stageAt;
exports.agentStages = agentKit18.parseStages;
exports.agentTotalSeconds = agentKit18.totalSeconds;
exports.matrixFrame = agentKit18.matrixFrame;
exports.matrixScene = agentKit18.matrixScene;
exports.stageLoop = agentKit18.stageLoop;
exports.PAD_KEYS = machineKit32.PAD_KEYS;
exports.calcFormat = machineKit32.calcFormat;
exports.calcInit = machineKit32.calcInit;
exports.calcKey = machineKit32.calcKey;
exports.calcRun = machineKit32.calcRun;
exports.calcStep = machineKit32.calcStep;
exports.changeCoins = machineKit32.changeCoins;
exports.drumVoice = machineKit32.drumVoice;
exports.lapMarks = machineKit32.lapMarks;
exports.lightPhase = machineKit32.lightPhase;
exports.money = machineKit32.money;
exports.nextStop = machineKit32.nextStop;
exports.padKey = machineKit32.padKey;
exports.parseFloors = machineKit32.parseFloors;
exports.parseItems = machineKit32.parseItems;
exports.parsePads = machineKit32.parsePads;
exports.parseScorePoints = machineKit32.parseScorePoints;
exports.parseTimes = machineKit32.parseTimes;
exports.pegDecode = machineKit32.pegDecode;
exports.pegEncode = machineKit32.pegEncode;
exports.pegLine = machineKit32.pegLine;
exports.pinsAt = machineKit32.pinsAt;
exports.pinsDecode = machineKit32.pinsDecode;
exports.pinsEncode = machineKit32.pinsEncode;
exports.queueAhead = machineKit32.queueAhead;
exports.scoreDigits = machineKit32.scoreDigits;
exports.scoreLead = machineKit32.scoreLead;
exports.stepMs = machineKit32.stepMs;
exports.stopwatchFace = machineKit32.stopwatchFace;
exports.tempIn = machineKit32.tempIn;
exports.thermoAngle = machineKit32.thermoAngle;
exports.thermoDrift = machineKit32.thermoDrift;
exports.thermoMode = machineKit32.thermoMode;
exports.thermoValue = machineKit32.thermoValue;
exports.ticketLabel = machineKit32.ticketLabel;
exports.tttBest = machineKit32.tttBest;
exports.tttTurn = machineKit32.tttTurn;
exports.tttWinner = machineKit32.tttWinner;
exports.vendCheck = machineKit32.vendCheck;
exports.KEY_ROW = benchKit31.KEY_ROW;
exports.abacusDigits = benchKit31.abacusDigits;
exports.abacusValue = benchKit31.abacusValue;
exports.angleKind = benchKit31.angleKind;
exports.arrowTile = benchKit31.arrowTile;
exports.beadTouch = benchKit31.beadTouch;
exports.beamTilt = benchKit31.beamTilt;
exports.benchSeeded = benchKit31.seeded;
exports.bitText = benchKit31.bitText;
exports.bitsOf = benchKit31.bitsOf;
exports.bubbleAt = benchKit31.bubbleAt;
exports.canSlide = benchKit31.canSlide;
exports.clockFace = benchKit31.clockFace;
exports.deviceTilt = benchKit31.deviceTilt;
exports.gearPath = benchKit31.gearPath;
exports.gearPhase = benchKit31.gearPhase;
exports.gearRadius = benchKit31.gearRadius;
exports.gearRatios = benchKit31.gearRatios;
exports.hashText = benchKit31.hashText;
exports.isBlack = benchKit31.isBlack;
exports.isLevel = benchKit31.isLevel;
exports.keyLayout = benchKit31.keyLayout;
exports.lockMatch = benchKit31.lockMatch;
exports.noteFreq = benchKit31.noteFreq;
exports.noteName = benchKit31.noteName;
exports.panSums = benchKit31.panSums;
exports.parseControl = benchKit31.parseControl;
exports.parseNote = benchKit31.parseNote;
exports.parseTeeth = benchKit31.parseTeeth;
exports.parseWeights = benchKit31.parseWeights;
exports.protractorAngle = benchKit31.protractorAngle;
exports.puzzleSolved = benchKit31.isSolved;
exports.rodBeads = benchKit31.rodBeads;
exports.shuffleBoard = benchKit31.shuffleBoard;
exports.slideTile = benchKit31.slide;
exports.snapAngle = benchKit31.snapAngle;
exports.solvedBoard = benchKit31.solvedBoard;
exports.spineLean = benchKit31.spineLean;
exports.spineLook = benchKit31.spineLook;
exports.tilesHome = benchKit31.tilesHome;
exports.valueOfBits = benchKit31.valueOfBits;
exports.wheelDrag = benchKit31.wheelDrag;
exports.wheelStep = benchKit31.wheelStep;
exports.zipperGap = benchKit31.zipperGap;
exports.zipperSettle = benchKit31.zipperSettle;
exports.GRADIENT_KINDS = shapeKit28.GRADIENT_KINDS;
exports.SHOT_MOVES = shapeKit28.SHOT_MOVES;
exports.TEAR_DISTANCE = shapeKit28.TEAR_DISTANCE;
exports.TONE_PRESETS = shapeKit28.TONE_PRESETS;
exports.adaptiveRadius = shapeKit28.adaptiveRadius;
exports.audible = shapeKit28.audible;
exports.colorAt = shapeKit28.colorAt;
exports.colorLuminance = shapeKit28.luminance;
exports.composeTables = shapeKit28.composeTables;
exports.cornerParams = shapeKit28.cornerParams;
exports.curvePath = shapeKit28.curvePath;
exports.curveTable = shapeKit28.curveTable;
exports.dbText = shapeKit28.dbText;
exports.dbToFader = shapeKit28.dbToFader;
exports.dbToGain = shapeKit28.dbToGain;
exports.edgeNumber = shapeKit28.edgeNumber;
exports.faderToDb = shapeKit28.faderToDb;
exports.fromOklab = shapeKit28.fromOklab;
exports.gainToDb = shapeKit28.gainToDb;
exports.gradientCss = shapeKit28.gradientCss;
exports.gridMove = shapeKit28.gridMove;
exports.loupeSpot = shapeKit28.loupeSpot;
exports.meterStep = shapeKit28.meterStep;
exports.mixColor = shapeKit28.mixColor;
exports.mixTables = shapeKit28.mixTables;
exports.monotoneCurve = shapeKit28.monotoneCurve;
exports.nestedRadius = shapeKit28.nestedRadius;
exports.normalizePoints = shapeKit28.normalizePoints;
exports.panGains = shapeKit28.panGains;
exports.panText = shapeKit28.panText;
exports.parseChannels = shapeKit28.parseChannels;
exports.parseCorners = shapeKit28.parseCorners;
exports.parseHex = shapeKit28.parseHex;
exports.parsePoints = shapeKit28.parsePoints;
exports.parseShots = shapeKit28.parseShots;
exports.parseStops = shapeKit28.parseStops;
exports.peakStep = shapeKit28.peakStep;
exports.pencilLoop = shapeKit28.pencilLoop;
exports.pointsText = shapeKit28.pointsText;
exports.precisionGain = shapeKit28.precisionGain;
exports.rubberBand = shapeKit28.rubberBand;
exports.shotAt = shapeKit28.shotAt;
exports.shotMove = shapeKit28.shotMove;
exports.shotStart = shapeKit28.shotStart;
exports.sortStops = shapeKit28.sortStops;
exports.squirclePath = shapeKit28.squirclePath;
exports.stopsText = shapeKit28.stopsText;
exports.timecode = shapeKit28.timecode;
exports.toHex = shapeKit28.toHex;
exports.toOklab = shapeKit28.toOklab;
exports.totalDuration = shapeKit28.totalDuration;
exports.ARM_END = spatialKit27.ARM_END;
exports.ARM_REST = spatialKit27.ARM_REST;
exports.ARM_START = spatialKit27.ARM_START;
exports.JOB_STATES = spatialKit27.JOB_STATES;
exports.MATERIALS = spatialKit27.MATERIALS;
exports.ORB_STATES = spatialKit27.ORB_STATES;
exports.armAngle = spatialKit27.armAngle;
exports.armProgress = spatialKit27.armProgress;
exports.clipPeaks = spatialKit27.clipPeaks;
exports.clipTime = spatialKit27.clipTime;
exports.clipWindow = spatialKit27.clipWindow;
exports.clusterAtRest = spatialKit27.clusterAtRest;
exports.clusterSeed = spatialKit27.clusterSeed;
exports.clusterStep = spatialKit27.clusterStep;
exports.coast = spatialKit27.coast;
exports.dropStretch = spatialKit27.dropStretch;
exports.edgeKey = spatialKit27.edgeKey;
exports.fillText = spatialKit27.fillText;
exports.filmStops = spatialKit27.filmStops;
exports.fresnel = spatialKit27.fresnel;
exports.grabWeights = spatialKit27.grabWeights;
exports.hexRgb = spatialKit27.hexRgb;
exports.inlineParts = spatialKit27.inlineParts;
exports.isTap = spatialKit27.isTap;
exports.lensSample = spatialKit27.lensSample;
exports.levelFollow = spatialKit27.levelFollow;
exports.makesCycle = spatialKit27.makesCycle;
exports.materialOf = spatialKit27.materialOf;
exports.mixMaterial = spatialKit27.mixMaterial;
exports.mixRgb = spatialKit27.mixRgb;
exports.orbMotion = spatialKit27.orbMotion;
exports.orbNoise = spatialKit27.orbNoise;
exports.outlinePoints = spatialKit27.outlinePoints;
exports.parseGraph = spatialKit27.parseGraph;
exports.pinchDelta = spatialKit27.pinchDelta;
exports.platterSpeed = spatialKit27.platterSpeed;
exports.platterStep = spatialKit27.platterStep;
exports.queueDropIndex = spatialKit27.dropIndex;
exports.queueMove = spatialKit27.moveItem;
exports.queueSummary = spatialKit27.queueSummary;
exports.ringStep = spatialKit27.ringStep;
exports.safeMediaUrl = spatialKit27.safeMediaUrl;
exports.scratchRate = spatialKit27.scratchRate;
exports.settledText = spatialKit27.settledText;
exports.smoothPath = spatialKit27.smoothPath;
exports.snapGrid = spatialKit27.snapGrid;
exports.streamWords = spatialKit27.streamWords;
exports.thinFilm = spatialKit27.thinFilm;
exports.toolbarSpot = spatialKit27.toolbarSpot;
exports.trimRange = spatialKit27.trimRange;
exports.viewOverflow = spatialKit27.viewOverflow;
exports.viewToContent = spatialKit27.viewToContent;
exports.wire = spatialKit27.wire;
exports.zoomAbout = spatialKit27.zoomAbout;
exports.DIAL_DIGITS = gadgetKit26.DIAL_DIGITS;
exports.DIAL_GAP = gadgetKit26.DIAL_GAP;
exports.DIAL_STOP = gadgetKit26.DIAL_STOP;
exports.beatIn = gadgetKit26.beatIn;
exports.beatMs = gadgetKit26.beatMs;
exports.bpmAt = gadgetKit26.bpmAt;
exports.clockDigits = gadgetKit26.clockDigits;
exports.developLook = gadgetKit26.developLook;
exports.dialGroups = gadgetKit26.dialGroups;
exports.dialHole = gadgetKit26.dialHole;
exports.dialPick = gadgetKit26.dialPick;
exports.dialPulses = gadgetKit26.dialPulses;
exports.dialReturn = gadgetKit26.dialReturn;
exports.dialTravel = gadgetKit26.dialTravel;
exports.dialTurn = gadgetKit26.dialTurn;
exports.ejectAt = gadgetKit26.ejectAt;
exports.labelCut = gadgetKit26.labelCut;
exports.labelFeed = gadgetKit26.labelFeed;
exports.labelText = gadgetKit26.labelText;
exports.nextStation = gadgetKit26.nextStation;
exports.nixieCells = gadgetKit26.nixieCells;
exports.nixieRoll = gadgetKit26.nixieRoll;
exports.parseStations = gadgetKit26.parseStations;
exports.pendulumAngle = gadgetKit26.pendulumAngle;
exports.reelRadius = gadgetKit26.reelRadius;
exports.reelSpin = gadgetKit26.reelSpin;
exports.tapeClock = gadgetKit26.tapeClock;
exports.tapeLength = gadgetKit26.tapeLength;
exports.tapeMarks = gadgetKit26.tapeMarks;
exports.tapeRetract = gadgetKit26.tapeRetract;
exports.tempoName = gadgetKit26.tempoName;
exports.tunerSignal = gadgetKit26.tunerSignal;
exports.tunerSnap = gadgetKit26.tunerSnap;
exports.weightAt = gadgetKit26.weightAt;
exports.DIE_FACES = deskKit25.DIE_FACES;
exports.clockLabel = deskKit25.clockLabel;
exports.crackPhase = deskKit25.crackPhase;
exports.cradleClicks = deskKit25.cradleClicks;
exports.cradleLift = deskKit25.cradleLift;
exports.cradleSwing = deskKit25.cradleSwing;
exports.dieRoll = deskKit25.dieRoll;
exports.dieTarget = deskKit25.dieTarget;
exports.dieValue = deskKit25.dieValue;
exports.flakeStart = deskKit25.flakeStart;
exports.flakeStep = deskKit25.flakeStep;
exports.globeFloor = deskKit25.globeFloor;
exports.globeShake = deskKit25.globeShake;
exports.grooveAlpha = deskKit25.grooveAlpha;
exports.hourglassFlip = deskKit25.hourglassFlip;
exports.padFall = deskKit25.padFall;
exports.padTear = deskKit25.padTear;
exports.rakeAngle = deskKit25.rakeAngle;
exports.sandLevels = deskKit25.sandLevels;
exports.stampPress = deskKit25.stampPress;
exports.stampSpot = deskKit25.stampSpot;
exports.stampTilt = deskKit25.stampTilt;
exports.tinePoints = deskKit25.tinePoints;
exports.ASCII_RAMP = inspiredKit21.ASCII_RAMP;
exports.ASCII_SCENES = inspiredKit21.ASCII_SCENES;
exports.DITHER_COLORS = inspiredKit21.DITHER_COLORS;
exports.DITHER_SHAPES = inspiredKit21.DITHER_SHAPES;
exports.GLOW_COLORS = inspiredKit21.GLOW_COLORS;
exports.GLOW_STATES = inspiredKit21.GLOW_STATES;
exports.PRINT_TAIL_ROWS = inspiredKit21.PRINT_TAIL_ROWS;
exports.asciiFrame = inspiredKit21.asciiFrame;
exports.asciiRows = inspiredKit21.asciiRows;
exports.bayerAt = inspiredKit21.bayerAt;
exports.bayerMatrix = inspiredKit21.bayerMatrix;
exports.charFor = inspiredKit21.charFor;
exports.ditherPick = inspiredKit21.ditherPick;
exports.dotGrow = inspiredKit21.dotGrow;
exports.envelope = inspiredKit21.envelope;
exports.fillLabel = inspiredKit21.fillLabel;
exports.glowLook = inspiredKit21.glowLook;
exports.gradientAt = inspiredKit21.gradientAt;
exports.hash01 = inspiredKit21.hash01;
exports.nearestIndex = inspiredKit21.nearestIndex;
exports.parseColorList = inspiredKit21.parseColorList;
exports.parseGlowState = inspiredKit21.parseGlowState;
exports.parseRamp = inspiredKit21.parseRamp;
exports.parseRgb = inspiredKit21.parseRgb;
exports.percentText = inspiredKit21.percentText;
exports.pixelLuma = inspiredKit21.pixelLuma;
exports.printHead = inspiredKit21.printHead;
exports.printState = inspiredKit21.printState;
exports.readProgress = inspiredKit21.readProgress;
exports.sceneLuma = inspiredKit21.sceneLuma;
exports.sectionInView = inspiredKit21.sectionInView;
exports.slideFocus = inspiredKit21.slideFocus;
exports.RULER_MAX_STEPS = snapKit20.RULER_MAX_STEPS;
exports.detentAt = snapKit20.detentAt;
exports.detentRotation = snapKit20.detentRotation;
exports.dialAngle = snapKit20.dialAngle;
exports.dialDelta = snapKit20.dialDelta;
exports.dialRest = snapKit20.dialRest;
exports.gridReorder = snapKit20.gridReorder;
exports.gridSlot = snapKit20.gridSlot;
exports.headRest = snapKit20.headRest;
exports.indicatorAt = snapKit20.indicatorAt;
exports.magnetPull = snapKit20.magnetPull;
exports.parseDialOptions = snapKit20.parseDialOptions;
exports.pendulumAtRest = snapKit20.pendulumAtRest;
exports.pendulumStep = snapKit20.pendulumStep;
exports.rulerIndex = snapKit20.rulerIndex;
exports.rulerRange = snapKit20.rulerRange;
exports.rulerRest = snapKit20.rulerRest;
exports.rulerValue = snapKit20.rulerValue;
exports.slotAtPoint = snapKit20.slotAtPoint;
exports.slotStep = snapKit20.slotStep;
exports.stepDecimals = snapKit20.stepDecimals;
exports.swingImpulse = snapKit20.swingImpulse;
exports.PIP_CORNERS = flingKit19.PIP_CORNERS;
exports.chainPath = flingKit19.chainPath;
exports.cornerPoint = flingKit19.cornerPoint;
exports.cornerStep = flingKit19.cornerStep;
exports.cruise = flingKit19.cruise;
exports.islandShape = flingKit19.islandShape;
exports.labelAt = flingKit19.labelAt;
exports.linkSize = flingKit19.linkSize;
exports.parseCorner = flingKit19.parseCorner;
exports.pipCorner = flingKit19.pipCorner;
exports.scrollForThumb = flingKit19.scrollForThumb;
exports.slideOutcome = flingKit19.slideOutcome;
exports.thumbMetrics = flingKit19.thumbMetrics;
exports.wrapOffset = flingKit19.wrapOffset;
exports.dampedAt = dampedKit18.dampedAt;
exports.linesHeight = dampedKit18.linesHeight;
exports.pageAfter = dampedKit18.pageAfter;
exports.parseSnaps = dampedKit18.parseSnaps;
exports.pilePose = dampedKit18.pilePose;
exports.sheetRest = dampedKit18.sheetRest;
exports.addTags = springKit17.addTags;
exports.alignDigits = springKit17.alignDigits;
exports.burstPoints = springKit17.burstPoints;
exports.codeChars = springKit17.codeChars;
exports.compactCount = springKit17.compactCount;
exports.counterText = springKit17.counterText;
exports.openSet = springKit17.openSet;
exports.parseTags = springKit17.parseTags;
exports.ratingAt = springKit17.ratingAt;
exports.shiftFor = springKit17.shiftFor;
exports.slotAt = springKit17.slotAt;
exports.stackLayout = springKit17.stackLayout;
exports.starFill = springKit17.starFill;
exports.swipeOpen = springKit17.swipeOpen;
exports.copyText = kit12.copyText;
exports.moveItem = kit12.moveItem;
exports.numbers = kit12.numbers;
exports.rovingIndex = kit12.rovingIndex;
exports.seeded = kit12.seeded;
exports.arcDash = kit15.arcDash;
exports.cellMark = kit15.cellMark;
exports.dayText = kit15.dayText;
exports.formatTime = kit15.formatTime;
exports.frameValues = kit15.frameValues;
exports.hour12 = kit15.hour12;
exports.inkOn = kit15.inkOn;
exports.luminance = kit15.luminance;
exports.parseDay = kit15.parseDay;
exports.raceRanks = kit15.raceRanks;
exports.radialSpots = kit15.radialSpots;
exports.relativeChange = kit15.relativeChange;
exports.rowDiffers = kit15.rowDiffers;
exports.signedNumbers = kit15.signedNumbers;
exports.spreadLabels = kit15.spreadLabels;
exports.stepTime = kit15.stepTime;
exports.timeParts = kit15.timeParts;
exports.weekStartOf = kit15.weekStartOf;
exports.angleTo = kit13.angleTo;
exports.changedSpan = kit13.changedSpan;
exports.clampTo = kit13.clampTo;
exports.dayNumber = kit13.dayNumber;
exports.diffLines = kit13.diffLines;
exports.flapSteps = kit13.flapSteps;
exports.funnelRows = kit13.funnelRows;
exports.ganttSpan = kit13.ganttSpan;
exports.linePath = kit13.linePath;
exports.matchNames = kit13.matchNames;
exports.mentionQuery = kit13.mentionQuery;
exports.niceTicks = kit13.niceTicks;
exports.pressureAt = kit13.pressureAt;
exports.shuffleOrder = kit13.shuffleOrder;
exports.squarify = kit13.squarify;
exports.strokeWidth = kit13.strokeWidth;
exports.tourPlace = kit13.tourPlace;
exports.waffleCells = kit13.waffleCells;
exports.wheelIndex = kit13.wheelIndex;
exports.wheelTilt = kit13.wheelTilt;
exports.cleanColor = kit.cleanColor;
exports.flip = kit.flip;
exports.measure = kit.measure;
exports.safeImageUrl = kit.safeImageUrl;
exports.tween = kit.tween;
exports.LOADER_BREATH = loaders.LOADER_BREATH;
exports.breathLap = loaders.breathLap;
exports.breathShift = loaders.breathShift;
exports.loaderFollowsBreath = loaders.loaderFollowsBreath;
exports.viewportHeight = viewport.viewportHeight;
exports.watchViewport = viewport.watchViewport;
exports.GLASS_DEMOS = GLASS_DEMOS;
exports.GLASS_ICONS = GLASS_ICONS;
exports.LOOK_FAMILIES = LOOK_FAMILIES;
exports.LOOK_FEELS = LOOK_FEELS;
exports.LOOK_PALETTES = LOOK_PALETTES;
exports.LOOK_TREATMENTS = LOOK_TREATMENTS;
exports.WIDGETS = WIDGETS;
exports.WIDGET_TAGS = WIDGET_TAGS;
exports.adoptLooks = adoptLooks;
exports.applyLook = applyLook;
exports.createGlassPop = createPop;
exports.defineWidgets = defineWidgets;
exports.glassify = glassify;
exports.lookInfo = lookInfo;
exports.lookNames = lookNames;
exports.lookRule = lookRule;
exports.lookTokens = lookTokens;
exports.looksCss = looksCss;
exports.mountGlassDemo = mountGlassDemo;
exports.setGlassTempo = setGlassTempo;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v18.11.0/dist/components/widgets.cjs.map