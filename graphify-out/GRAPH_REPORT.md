# Graph Report - LudoSport  (2026-12-11)

## Corpus Check
- 25 files · ~147,321 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 1, .gs 1, .toml 1)

## Summary
- 715 nodes · 1002 edges · 43 communities (14 shown, 29 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c41e06aa`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- LudoSportApp
- test_challenger_marcador_ui.py
- TestR4TimerControlsHierarchy
- TestR3LaserVisualThemeAndAnimations
- TestR1MedalleroAndAccessibility
- test_empirical_timer_r2_r5.js
- vercel.json
- .calculate_badges
- TestR2PodiumZeroStateAndDynamicActivation
- TestR2OfficialTimerLogic
- test_empirical_challenger.js
- TestTableMetricsStability
- TestLaserHoverEffectsAndKeyframes
- test_fencer_academy.js
- TestScrollClearanceAndDockOverlap
- test_cards_feature.js
- TestR3TextContrast
- TestR5AccidentalTouchPrevention
- TestFencerAcademySupabaseSync
- TestTableRenderingStressHarness
- TestR1ShooterCardWrapping
- test_challenger_marcador_ui.js
- test_challenger_marcador_ui.py
- TestR1NameWrappingAdversarial
- TestR4VisualHierarchyAdversarial
- test_ranking_academy.js
- test_score_buttons_timer.js
- MockElement
- TestPodiumZeroStateVsActiveStateEdgeCases
- TestScoreButtonsDisabledDuringTimer
- TestScoreButtonsTimerContracts
- MockElement
- ClassListMock
- keep-supabase-alive.yml
- ClassListMock
- getOrCreateMockElement
- TestAdversarialEdgeCases
- TestFencerAcademyModalUI
- TestResponsiveLayout

## God Nodes (most connected - your core abstractions)
1. `LudoSportApp` - 90 edges
2. `TestMonthlyBadgesSystem` - 16 edges
3. `MockElement` - 11 edges
4. `MockElement` - 10 edges
5. `TestFencerAcademySupabaseSync` - 10 edges
6. `TestResponsiveLayout` - 9 edges
7. `TestR1NameWrappingAdversarial` - 9 edges
8. `TestScoreButtonsTimerContracts` - 9 edges
9. `TestR2OfficialTimerLogic` - 9 edges
10. `ClassListMock` - 8 edges

## Surprising Connections (you probably didn't know these)
- `getOrCreateMockElement()` --calls--> `MockElement`  [EXTRACTED]
  test_ranking_academy.js → test_ranking_academy.js  _Bridges community 34 → community 38_

## Import Cycles
- None detected.

## Communities (43 total, 29 thin omitted)

### Community 0 - "LudoSportApp"
Cohesion: 0.07
Nodes (4): DEFAULT_FENCERS, LudoSportApp, MONTH_NAMES, normalizeSupabaseUrl()

### Community 1 - "test_challenger_marcador_ui.py"
Cohesion: 0.05
Nodes (8): channel_luminance(), composite_alpha(), contrast_ratio(), relative_luminance(), TestMedalleroAndWcagContrastStress, TestTableMetricsAndScrollClearance, TestR6TactileHitAreas, TestR4TableMetricsAndScrollClearance

### Community 5 - "test_empirical_timer_r2_r5.js"
Cohesion: 0.09
Nodes (9): appModule, appSource, ClassListMock, failureList, fs, getOrCreateMockElement(), MockElement, mockElements (+1 more)

### Community 6 - "vercel.json"
Cohesion: 0.50
Nodes (3): cleanUrls, name, version

### Community 7 - ".calculate_badges"
Cohesion: 0.12
Nodes (3): format_month_name(), LeagueBadgesLogic, TestMonthlyBadgesSystem

### Community 10 - "test_empirical_challenger.js"
Cohesion: 0.09
Nodes (11): formatMonthName(), LeagueBadgesService, appModule, appSource, channelLuminance(), fs, getOrCreateMockElement(), MockElement (+3 more)

### Community 14 - "test_fencer_academy.js"
Cohesion: 0.06
Nodes (29): academyInput, app, appJs, appModule, appSource, assert, blockedFencer, createdFencer (+21 more)

### Community 18 - "test_cards_feature.js"
Cohesion: 0.08
Nodes (16): app, appModule, appSource, assert, ClassListMock, dbRowLegacy, fs, getOrCreateMockElement() (+8 more)

### Community 24 - "test_challenger_marcador_ui.js"
Cohesion: 0.12
Nodes (10): assert, cssContent, fs, htmlContent, jsContent, MockElement, path, relativeLuminance() (+2 more)

### Community 25 - "test_challenger_marcador_ui.py"
Cohesion: 0.07
Nodes (7): alpha_composite(), contrast_ratio(), relative_luminance(), srgb_channel_to_linear(), TestR3WCAGContrastAdversarial, TestR5AndR2DefensiveGuards, TestR6TactileHitAreasAdversarial

### Community 28 - "test_ranking_academy.js"
Cohesion: 0.04
Nodes (41): a1Stats, a2Stats, allStandings, almeriaStandings, app, appModule, appSource, assert (+33 more)

### Community 29 - "test_score_buttons_timer.js"
Cohesion: 0.07
Nodes (17): app, appModule, appSource, assert, btnADec, btnAInc, btnBDec, btnBInc (+9 more)

### Community 36 - "keep-supabase-alive.yml"
Cohesion: 0.17
Nodes (11): jobs, ping, name, on, schedule, workflow_dispatch, runs-on, steps (+3 more)

### Community 38 - "getOrCreateMockElement"
Cohesion: 0.67
Nodes (3): createApp(), getOrCreateMockElement(), testCombatRecording()

## Knowledge Gaps
- **29 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `TestFencerAcademySupabaseSync` connect `TestFencerAcademySupabaseSync` to `test_challenger_marcador_ui.py`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `LudoSportApp` be split into smaller, more focused modules?**
  _Cohesion score 0.07069320521619767 - nodes in this community are weakly interconnected._
- **Why does `TestR1NameWrappingAdversarial` connect `TestR1NameWrappingAdversarial` to `test_challenger_marcador_ui.py`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **Should `test_challenger_marcador_ui.py` be split into smaller, more focused modules?**
  _Cohesion score 0.05279034690799397 - nodes in this community are weakly interconnected._
- **Should `test_empirical_timer_r2_r5.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09057971014492754 - nodes in this community are weakly interconnected._
- **Should `.calculate_badges` be split into smaller, more focused modules?**
  _Cohesion score 0.12 - nodes in this community are weakly interconnected._
- **Should `TestR2OfficialTimerLogic` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._