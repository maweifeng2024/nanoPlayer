# Documentation index

Start here instead of relying on dated files discovered by search.

## Current documents

- [首页推荐设计](architecture/RECOMMENDATIONS.md)、[本轮验收](development/RECOMMENDATIONS_VERIFICATION.md)、[Worker 部署](../services/recommendations/README.md)。

- [本轮 UI 测试清单](development/UI_REVIEW_2026-11-02.md)

- [设计系统与源码评审](../designs/nanoplayer-design-system/project/README.md)：当前 token 快照、问题优先级、组件契约与后续验收清单；建议尚未落地。

- [`PROJECT_STRUCTURE.md`](PROJECT_STRUCTURE.md): repository boundaries and the client-extension contract.
- [`product/PRODUCT_AND_TECHNICAL_PLAN.md`](product/PRODUCT_AND_TECHNICAL_PLAN.md): product scope and long-term technical baseline.
- [`architecture/OVERVIEW.md`](architecture/OVERVIEW.md): implemented shared architecture and safety boundaries.
- [`design/DESIGN_SYSTEM.md`](design/DESIGN_SYSTEM.md): current visual baseline and regression assets.
- [`development/SETUP.md`](development/SETUP.md): local setup and validation workflow.
- [`development/COMMANDS.md`](development/COMMANDS.md): development, build, test, and release command reference.
- [`development/REGRESSION_CHECKLIST.md`](development/REGRESSION_CHECKLIST.md): mandatory review and recurring-risk tests by change scope and client.
- [`release/RELEASE_PROCESS.md`](release/RELEASE_PROCESS.md): versioning and publication workflow.
- [`release/DISTRIBUTION_MATRIX.md`](release/DISTRIBUTION_MATRIX.md): client/package support and qualification boundaries.
- [`clients/README.md`](clients/README.md): current desktop, Android, iOS, and website lifecycle matrix.

- [`../website/README.md`](../website/README.md): Cloudflare hosting, download synchronization and website-only deployment.

## Client documents

- [`clients/desktop/`](clients/desktop/README.md): desktop status and updater behavior.
- [`clients/android/`](clients/android/README.md): Android architecture, setup, status, and desktop-parity contract.
- [`clients/ios/`](clients/ios/README.md): iOS/iPadOS native integration and lifecycle scripts; installable qualification pending.
- [`clients/ios/DESIGN.md`](clients/ios/DESIGN.md): confirmed iPhone/iPad design and Wi-Fi transfer contract.
- [`clients/ios/LIBRARY_DESIGN.md`](clients/ios/LIBRARY_DESIGN.md): 0.1.23 library baseline; current redesign and acceptance are linked separately.
- [`clients/ios/LIBRARY_REDESIGN.md`](clients/ios/LIBRARY_REDESIGN.md): 2026-10-16 confirmed first-level selection, explicit references/copies and Wi-Fi folder-transfer design; final iOS device qualification pending.
- [`clients/ios/STATUS.md`](clients/ios/STATUS.md): compiled implementation, current evidence and pending device gates.
- [`clients/ios/WORKFLOW.md`](clients/ios/WORKFLOW.md): repeatable setup, development, testing and release gates.
- [`clients/MOBILE_FEASIBILITY.md`](clients/MOBILE_FEASIBILITY.md): cross-mobile feasibility analysis and trade-offs.

## Archive

[`archive/`](archive/README.md) contains dated audits, proposals, implementation notes, and superseded visual evidence. These files explain earlier decisions but are not current status or command authority.

Latest dated review: [2026-12-18 codebase and iOS file-management review](archive/2026-12-18-codebase-review.md).

Review follow-up checklist and implemented iOS interface comparison: [2026-12-18 review follow-up](development/REVIEW_2026-12-18_FOLLOWUP.md).

Latest iOS review: [2026-10-14 player fix and pending library design](archive/2026-10-14-ios-player-library-review.md).

Latest iOS implementation: [2026-10-15 three-source library](archive/2026-10-15-ios-library-implementation.md).

Latest iOS library review: [2026-10-16 implementation and validation](archive/2026-10-16-ios-library-redesign.md).

Latest shared UI implementation and acceptance checklist: [2026-10-19 consistency, home collections and playlist menus](archive/2026-10-19-ui-consistency.md).
