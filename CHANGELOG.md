## [2.0.1](https://github.com/crate-works/raspbocrate/compare/v2.0.0...v2.0.1) (2026-12-20)

### Bug Fixes

* keep links between media and transcripts when importing files ([0ddf8b5](https://github.com/crate-works/raspbocrate/commit/0ddf8b503118634e69a00fca384cc498ec0a7784))
* **pi:** point people from the welcome pop-up to their usual browser ([1bf7276](https://github.com/crate-works/raspbocrate/commit/1bf7276388ce8ff4ae69bdce474e3b6a9e60f6af))

## [2.0.0](https://github.com/crate-works/raspbocrate/compare/v1.10.1...v2.0.0) (2026-12-18)

### ⚠ BREAKING CHANGES

* **pi:** USB drives formatted as ext4 (or ext2/ext3) no longer mount. Format them as exFAT.

### Features

* open the catalogue automatically with a captive portal ([#30](https://github.com/crate-works/raspbocrate/issues/30)) ([a3185fd](https://github.com/crate-works/raspbocrate/commit/a3185fd221170aba4a83e34ba3c949e172b00299))
* **pi:** only mount the USB filesystem types we expect ([#47](https://github.com/crate-works/raspbocrate/issues/47)) ([5869584](https://github.com/crate-works/raspbocrate/commit/586958453c175d9e28aae876e3d01b76b3e52902))
* **pi:** remove Dozzle and mount the USB drive read-only ([#37](https://github.com/crate-works/raspbocrate/issues/37)) ([21cd1bf](https://github.com/crate-works/raspbocrate/commit/21cd1bfe08eadc3f0dde8c308af8c7ea87532504))
* **raspbocapi:** shut down cleanly on SIGINT/SIGTERM ([6d60303](https://github.com/crate-works/raspbocrate/commit/6d6030339d9f947d91630771dfa8923712dda911))
* **raspbocrate:** load route data in loaders with queryClient.query ([be5226f](https://github.com/crate-works/raspbocrate/commit/be5226fd836f27598130aae4f2759a9d56b166c0))
* remove OpenSearch and MySQL leftovers and report the memory saved ([#14](https://github.com/crate-works/raspbocrate/issues/14)) ([9ff59e9](https://github.com/crate-works/raspbocrate/commit/9ff59e95f25f0962d0d257b98f9c2d72f50d27b7))
* run on arocapi 5 with Postgres 18 and Postgres search ([#13](https://github.com/crate-works/raspbocrate/issues/13)) ([18e2232](https://github.com/crate-works/raspbocrate/commit/18e2232d168ed02a7e6e5c34add53aea466f601c))
* warn when a drive is on a USB 3 link, which knocks out the hotspot ([#31](https://github.com/crate-works/raspbocrate/issues/31)) ([1f59f5d](https://github.com/crate-works/raspbocrate/commit/1f59f5dedc5c9fccf60d26e45d20dad4618467f7))

### Bug Fixes

* **deps:** apply biome 2.6 formatting ([c1c5da3](https://github.com/crate-works/raspbocrate/commit/c1c5da331ee39a90988fa17092b65c59c33e30a1))
* **deps:** build website Tailwind with @tailwindcss/vite ([0142662](https://github.com/crate-works/raspbocrate/commit/014266240799d9ef62a453685e32529e515f8a21)), closes [vitejs/vite#23096](https://github.com/vitejs/vite/issues/23096)
* **deps:** call dotenv-cli by its new alias ([3fdb3c2](https://github.com/crate-works/raspbocrate/commit/3fdb3c208abe74c7c796a36aa58835422a59a140))
* **deps:** drop knip ignores that knip 6.45 no longer needs ([1b75af8](https://github.com/crate-works/raspbocrate/commit/1b75af87c1bce0229b5b9dad8d1facd095a4f58a))
* **deps:** drop redundant router Wrap flagged by biome 2.6 ([02b64e4](https://github.com/crate-works/raspbocrate/commit/02b64e4244cb897505f2099cf19ccf490ffc8ed0))
* **deps:** drop sharp from allowBuilds ([97fb821](https://github.com/crate-works/raspbocrate/commit/97fb82161de3f1f192ba54b5d1dada05700dcef9))
* **deps:** exclude generated CHANGELOG from biome ([8738b25](https://github.com/crate-works/raspbocrate/commit/8738b2512fb51eb3644a168f41d6ca083ca41c51))
* **deps:** ignore unused shadcn/ui exports in knip 6.46+ and drop the Prisma client ignore ([b6c86ec](https://github.com/crate-works/raspbocrate/commit/b6c86ec061f2ed352df1bbe8394d4c53f1cd5f0a))
* **deps:** keep Astro 6 whitespace compression ([72178b6](https://github.com/crate-works/raspbocrate/commit/72178b6a9a270494c1f89fb4f01611edf2e1e55a))
* **deps:** load node types explicitly for TypeScript 7 ([325455a](https://github.com/crate-works/raspbocrate/commit/325455ad7cd416f19f2db4f0dffc552a75987a96))
* **deps:** match Layout closing tags for Astro 7's compiler ([ea8fcbb](https://github.com/crate-works/raspbocrate/commit/ea8fcbb24fb0e8939f6fa4114342d340bb3597d6))
* **deps:** migrate Biome config and apply 2.6.11 union formatting ([eb99cb5](https://github.com/crate-works/raspbocrate/commit/eb99cb56fe1444b6e6b21fcdc634b16cd4956ec9))
* **deps:** migrate biome config to 2.6 ([8e72303](https://github.com/crate-works/raspbocrate/commit/8e723033d3f97fa7c9164f076a4ae76c6e40e9c5))
* **deps:** pin prisma CLI to 7.10.1 ([1b855ec](https://github.com/crate-works/raspbocrate/commit/1b855ec0535bfcc8b4654ebd3e1008a8485f3d3e))
* **deps:** regenerate route tree with the new router generator ([4dbe3fc](https://github.com/crate-works/raspbocrate/commit/4dbe3fccb7be05c1ff4cec26222366ae2d2e3034))
* **deps:** rename server fn inputValidator to validator ([7aff248](https://github.com/crate-works/raspbocrate/commit/7aff248cbd7fe75c7c1502b9f1d3b4189900a775))
* find a crate's files by filename or [@id](https://github.com/id), never by name ([#24](https://github.com/crate-works/raspbocrate/issues/24)) ([180a95c](https://github.com/crate-works/raspbocrate/commit/180a95c71e349a1d6e2f50471b9aaa7ab1962f2e))
* find files by the words in their names ([#16](https://github.com/crate-works/raspbocrate/issues/16)) ([8bc4a49](https://github.com/crate-works/raspbocrate/commit/8bc4a4965bd47317331f607f012a0a5663f33e3f))
* hide the location field and the citation help link an offline Pi can't reach ([a6fab6f](https://github.com/crate-works/raspbocrate/commit/a6fab6fd4496485914083a6ea2c84073b264b250))
* link the captive portal welcome page to the catalogue only ([425fdc6](https://github.com/crate-works/raspbocrate/commit/425fdc68e4106870032bcb1b97d6256a051c6ff9))
* list only the files the drive has in an entity's Metadata ([#17](https://github.com/crate-works/raspbocrate/issues/17)) ([5267db7](https://github.com/crate-works/raspbocrate/commit/5267db79296488cda9b05b28e4cfc2dbf6bae2de))
* **opensearch:** bump OpenSearch to 3.10.1 for the bundled JDK fix ([db4a20c](https://github.com/crate-works/raspbocrate/commit/db4a20c022d7022a50a0e1953399be2a6a8e0c76))
* **pi:** mount USB drives formatted as ext4 ([#43](https://github.com/crate-works/raspbocrate/issues/43)) ([6d9be72](https://github.com/crate-works/raspbocrate/commit/6d9be72c7f31bc8045d92bc121a6c0ea3871d5e0))
* **pi:** pin Oni, Dozzle and nginx to their major versions ([#28](https://github.com/crate-works/raspbocrate/issues/28)) ([55418bf](https://github.com/crate-works/raspbocrate/commit/55418bf6a4659fa67551fdce4c605cfd2776e297))
* **release:** rely on the plugins' own copy of the conventionalcommits preset ([0eac249](https://github.com/crate-works/raspbocrate/commit/0eac249f07b6d266fb8d41e9be5f6103e70943d4))
* **release:** use the conventionalcommits preset so `!` cuts a major release ([c6f8496](https://github.com/crate-works/raspbocrate/commit/c6f849654adceae208bc33f5093a8e2ae129b4a0))
* replace the placeholder text on the Oni home page ([#29](https://github.com/crate-works/raspbocrate/issues/29)) ([ef6be73](https://github.com/crate-works/raspbocrate/commit/ef6be73810c2eaaaa7e2b9e805c13c42ef574029))

### Performance Improvements

* import each crate in one transaction ([#18](https://github.com/crate-works/raspbocrate/issues/18)) ([1bd992d](https://github.com/crate-works/raspbocrate/commit/1bd992db3fe8009eda30a17f41ab29fa8fa89d63))
* replace each crate's rows on re-import instead of updating them one at a time ([#20](https://github.com/crate-works/raspbocrate/issues/20)) ([7b03352](https://github.com/crate-works/raspbocrate/commit/7b0335251098cda115ea884e759bebaab5d3d0ac))

## [1.10.1](https://github.com/crate-works/raspbocrate/compare/v1.10.0...v1.10.1) (2026-11-12)


### Bug Fixes

* **docker:** run images on the current Node.js LTS ([6c359f9](https://github.com/crate-works/raspbocrate/commit/6c359f965be309a12dfc4d7eda02a8b244320158))
* **image-builder:** rebase pi-gen patch on upstream ([fee48ee](https://github.com/crate-works/raspbocrate/commit/fee48ee9b12d52c6970d8310321925074436f343)), closes [RPI-Distro/pi-gen#933](https://github.com/RPI-Distro/pi-gen/issues/933)
* **oni-ui:** update configs for the current ONI schema ([9afd297](https://github.com/crate-works/raspbocrate/commit/9afd297e0139d531bb5c0337c4eef964ac2e623f))
* **pi:** serve the API through nginx at /api ([defb086](https://github.com/crate-works/raspbocrate/commit/defb08629f80176aa8be85afbb235f4e887ed452))

# [1.10.0](https://github.com/crate-works/raspbocrate/compare/v1.9.1...v1.10.0) (2026-06-29)


### Features

* **oni-ui:** disable maps for offline deployments ([00f1503](https://github.com/crate-works/raspbocrate/commit/00f1503a1d73468ff256b978c4fad105287789b4))

## [1.9.1](https://github.com/crate-works/raspbocrate/compare/v1.9.0...v1.9.1) (2026-05-27)


### Bug Fixes

* indexing for new schema ([9a4e119](https://github.com/crate-works/raspbocrate/commit/9a4e1197364670931dbb2c178de1b067c1fb32f2))

# [1.9.0](https://github.com/paradisec-archive/raspbocrate/compare/v1.8.0...v1.9.0) (2026-05-26)


### Bug Fixes

* redo migration for new table names ([55d22bb](https://github.com/paradisec-archive/raspbocrate/commit/55d22bb4880cb8e4b8cdc1af188569ca8426ae90))


### Features

* skip dot files and accept prefixed metadata when importing ([a19b901](https://github.com/paradisec-archive/raspbocrate/commit/a19b9010ecc962b78196d3a3b3e8da948f06da44))

# [1.8.0](https://github.com/paradisec-archive/raspbocrate/compare/v1.7.1...v1.8.0) (2026-05-06)


### Bug Fixes

* changes for latest arocapi ([94cff22](https://github.com/paradisec-archive/raspbocrate/commit/94cff2277144b9395bcf200899441d9a5092ca48))
* need arocapi for raspbocrate models schema ([8e07c05](https://github.com/paradisec-archive/raspbocrate/commit/8e07c05f66e3a3a653f04ff6fafc337ad2b4ea85))
* remove patches now integrated upstream ([c85ae70](https://github.com/paradisec-archive/raspbocrate/commit/c85ae70970154ea3a90c0bfebff0794a1d632d67))
* removeable devices that don't look removable ([5af09fd](https://github.com/paradisec-archive/raspbocrate/commit/5af09fde80899caf8b83b3d462e6f43b1645736a))
* switch website to @tailwindcss/postcss to unblock build ([c266c09](https://github.com/paradisec-archive/raspbocrate/commit/c266c09ed99ec04a2861033c456c65dedaebb598)), closes [withastro/astro#16542](https://github.com/withastro/astro/issues/16542)


### Features

* poll drive imports to avoid nginx timeouts ([f003af6](https://github.com/paradisec-archive/raspbocrate/commit/f003af629577749547e567e3bfdfd2935baca254))

## [1.7.1](https://github.com/paradisec-archive/raspbocrate/compare/v1.7.0...v1.7.1) (2026-02-19)


### Bug Fixes

* make sure raspbocrate container can write to /data ([cd16d4d](https://github.com/paradisec-archive/raspbocrate/commit/cd16d4d11a8917720e3f878face7ba5f0e2e22f8))

# [1.7.0](https://github.com/paradisec-archive/raspbocrate/compare/v1.6.2...v1.7.0) (2026-02-18)


### Bug Fixes

* better filepath conversion from ro-crate to what is on disk ([46ca0b7](https://github.com/paradisec-archive/raspbocrate/commit/46ca0b787035ae171a14132451ea69e14064901c))
* minor oni config updates ([2aa77c1](https://github.com/paradisec-archive/raspbocrate/commit/2aa77c11b6d214d86a4f01ca5edea3f7094257e9))
* **raspbocapi:** use filesystem size instead of db size in file handler get ([db7c611](https://github.com/paradisec-archive/raspbocrate/commit/db7c611583ce6d7b872f979e7d57c6c2b216ce8e))


### Features

* **raspbocrate:** copy and filter RO-Crate metadata to local filesystem ([c96ac48](https://github.com/paradisec-archive/raspbocrate/commit/c96ac4814fd2172c7e51269fbcd5dea2730173d3))
* **raspbocrate:** show per-mimetype file counts and move about text ([c587983](https://github.com/paradisec-archive/raspbocrate/commit/c587983ed59c8acb82963dac9c301ab0b404a489))

## [1.6.2](https://github.com/paradisec-archive/raspbocrate/compare/v1.6.1...v1.6.2) (2026-02-16)


### Performance Improvements

* **opensearch:** optimise container for basic usage ([04b6171](https://github.com/paradisec-archive/raspbocrate/commit/04b61713a372fbc104af6fccd1327728f03bf508))

## [1.6.1](https://github.com/paradisec-archive/raspbocrate/compare/v1.6.0...v1.6.1) (2026-02-13)


### Bug Fixes

* halve size of opensearch image ([297be29](https://github.com/paradisec-archive/raspbocrate/commit/297be29d74ff2c0b54208e59ad5a3c398108c312))
* **raspbocrate:** add SidebarTrigger for mobile sidebar access ([c3ec6c4](https://github.com/paradisec-archive/raspbocrate/commit/c3ec6c4ad11e80b1dd67f20024a45291ce22636f))

# [1.6.0](https://github.com/paradisec-archive/raspbocrate/compare/v1.5.0...v1.6.0) (2026-02-13)


### Features

* **opensearch:** add custom OpenSearch container image ([55d994a](https://github.com/paradisec-archive/raspbocrate/commit/55d994a13a8f7960d5cda91026d31c52de5fc588))

# [1.5.0](https://github.com/paradisec-archive/raspbocrate/compare/v1.4.2...v1.5.0) (2026-02-12)


### Features

* optimise hostapd setup ([17e85a4](https://github.com/paradisec-archive/raspbocrate/commit/17e85a44a8eac930a632d2d8d915681c2cc6c920))

## [1.4.2](https://github.com/paradisec-archive/raspbocrate/compare/v1.4.1...v1.4.2) (2026-02-11)


### Bug Fixes

* opensearch url ([7742375](https://github.com/paradisec-archive/raspbocrate/commit/77423756a7c3c50c058b2a190789f02f754988e6))

## [1.4.1](https://github.com/paradisec-archive/raspbocrate/compare/v1.4.0...v1.4.1) (2026-02-11)


### Bug Fixes

* base URL ([9273596](https://github.com/paradisec-archive/raspbocrate/commit/9273596fa81f48960e7260d83b70cf9b03be68ae))
* make build stage executable ([3f1a789](https://github.com/paradisec-archive/raspbocrate/commit/3f1a789280129736d9f3622a4144dfc704909abb))
* test image needs to be bigger ([57d9000](https://github.com/paradisec-archive/raspbocrate/commit/57d90000bfc0f3a3a8bea4906b329fa13df92871))

# [1.4.0](https://github.com/paradisec-archive/raspbocrate/compare/v1.3.1...v1.4.0) (2026-02-11)


### Bug Fixes

* update raspbocapi health check ([8f82f05](https://github.com/paradisec-archive/raspbocrate/commit/8f82f0568d69ae6147bc496931a1d79ec74b2d74))


### Features

* add dozzle for container management ([aebc487](https://github.com/paradisec-archive/raspbocrate/commit/aebc48771071ecc7fa5d00f50069458bcd4082f4))
* add nginx reverse proxy for path-based routing ([3e54433](https://github.com/paradisec-archive/raspbocrate/commit/3e544336e65d940a0ab1569f21d755a8eee042a6))

## [1.3.1](https://github.com/paradisec-archive/raspbocrate/compare/v1.3.0...v1.3.1) (2026-02-10)


### Bug Fixes

* simplify the mount options ([fd22c77](https://github.com/paradisec-archive/raspbocrate/commit/fd22c77fbdb16bddc93ede46286385fcc574a008))

# [1.3.0](https://github.com/paradisec-archive/raspbocrate/compare/v1.2.0...v1.3.0) (2026-02-09)


### Bug Fixes

* make search work ([b5a2401](https://github.com/paradisec-archive/raspbocrate/commit/b5a24016860cb273547717a6b85d1c0e66e1e48e))


### Features

* add reset data button and data stats to home page ([47d7ebc](https://github.com/paradisec-archive/raspbocrate/commit/47d7ebc549842facfa928321c492affef8ff2fd9))

# [1.2.0](https://github.com/paradisec-archive/raspbocrate/compare/v1.1.6...v1.2.0) (2026-02-09)


### Features

* flash Pi 5 power LED when all containers are healthy ([0f777b3](https://github.com/paradisec-archive/raspbocrate/commit/0f777b399863f2ad69bef2064ec16bc50bd3ffd8))

## [1.1.6](https://github.com/paradisec-archive/raspbocrate/compare/v1.1.5...v1.1.6) (2026-02-09)


### Bug Fixes

* correct the object types ([30577f2](https://github.com/paradisec-archive/raspbocrate/commit/30577f2c74cbd9bc399de593b72f0b6c58f785cc))

## [1.1.5](https://github.com/paradisec-archive/raspbocrate/compare/v1.1.4...v1.1.5) (2026-02-07)


### Bug Fixes

* add restart policy and opensearch dependency to raspbocapi ([3f307e2](https://github.com/paradisec-archive/raspbocrate/commit/3f307e20c9ee59e623682b348987872634b23b83))
* container dd and port settings ([fd459b6](https://github.com/paradisec-archive/raspbocrate/commit/fd459b6ec6428f9ef8f24f4acb01650462d99efe))
* raspocapi listneing on 0/0 ([52d867b](https://github.com/paradisec-archive/raspbocrate/commit/52d867b5591e0125fe892e81bc6e2d91b054ffc9))
* stop hostapd restarts ([2caf14e](https://github.com/paradisec-archive/raspbocrate/commit/2caf14ea8a960e1c16545748d4cb14825d707aa7))

## [1.1.4](https://github.com/paradisec-archive/raspbocrate/compare/v1.1.3...v1.1.4) (2026-02-07)


### Bug Fixes

* update raspbocapi package ([63b44fd](https://github.com/paradisec-archive/raspbocrate/commit/63b44fdb3fda0964d567c4c8f0dc01829478c334))

## [1.1.3](https://github.com/paradisec-archive/raspbocrate/compare/v1.1.2...v1.1.3) (2026-02-06)


### Bug Fixes

* make mysql connections not hang ([eb02ca2](https://github.com/paradisec-archive/raspbocrate/commit/eb02ca2bf249ad35b221335ea19b6e8a400ff282))
* preload the exact images in the docker compose ([3e4a97e](https://github.com/paradisec-archive/raspbocrate/commit/3e4a97ec3f94ccb70a01c28d16e8a8a2cee86570))
* you need power before wifi! ([ebaf489](https://github.com/paradisec-archive/raspbocrate/commit/ebaf489fb4a078a560be70e8613c61c5a6e04303))

## [1.1.2](https://github.com/paradisec-archive/raspbocrate/compare/v1.1.1...v1.1.2) (2026-02-06)


### Bug Fixes

* container config and ports ([dc91a1e](https://github.com/paradisec-archive/raspbocrate/commit/dc91a1ed403858ae8b649a66de2ca5c212d44f21))
* migrate the database ([5ae8a39](https://github.com/paradisec-archive/raspbocrate/commit/5ae8a39c7b0137f264d12a311ba342a0ac43eff6))
* temp drop mysql to 5 to remove locking issue ([8b16082](https://github.com/paradisec-archive/raspbocrate/commit/8b1608296ae3a7f8b36043f4c471b70e9a79fa4c))
* wrong Bind name in systemd service ([675a0b1](https://github.com/paradisec-archive/raspbocrate/commit/675a0b1b8f0d40e52c0902774b9de8f007e3e289))

## [1.1.1](https://github.com/paradisec-archive/raspbocrate/compare/v1.1.0...v1.1.1) (2026-02-06)


### Bug Fixes

* make stage exectuable ([bb54835](https://github.com/paradisec-archive/raspbocrate/commit/bb54835ce94a5569258e69ace8090fe51645d3de))
* pull the latest docker iages ([804ebbb](https://github.com/paradisec-archive/raspbocrate/commit/804ebbb5d7fd052d4c8fbb8b1da2b543636d11a7))

# [1.1.0](https://github.com/paradisec-archive/raspbocrate/compare/v1.0.0...v1.1.0) (2026-02-06)


### Bug Fixes

* devtools hydration issue ([ee3941f](https://github.com/paradisec-archive/raspbocrate/commit/ee3941fc24eb61d5f6cd0023a371e8c6249fb28c))
* map oni-ui port to 80 on host ([f523e20](https://github.com/paradisec-archive/raspbocrate/commit/f523e2033941e028ae5cab4dbfc2d6c76c41e97d))
* rasbocrate url ([7cb6596](https://github.com/paradisec-archive/raspbocrate/commit/7cb65968b8e03f6b94a43596286557f35ec69ec2))
* **raspbocapi:** drop unused rocrate column from Entity table ([0672b73](https://github.com/paradisec-archive/raspbocrate/commit/0672b730a0f617ec1018d181fb62d3980e2c71fe))
* **raspbocrate:** add notFoundComponent to root route ([b246b8e](https://github.com/paradisec-archive/raspbocrate/commit/b246b8ed249cb942579debb9afe3fa523bf750e0))
* **raspbocrate:** fix entity ID resolution and file size parsing ([742d40e](https://github.com/paradisec-archive/raspbocrate/commit/742d40ef1bea9e4a30877e80da10fdfc93046175))


### Features

* **image-builder:** add USB drive automounting ([1a69076](https://github.com/paradisec-archive/raspbocrate/commit/1a6907632913cd41fe0f20e8f6fe5ec63a04b51e))
* **raspbocrate:** add media directory scanning alongside USB drives ([a4a6de4](https://github.com/paradisec-archive/raspbocrate/commit/a4a6de4bb40c97d8912f90098d7be3f46a2f28ed))
* **raspbocrate:** show import errors in drive detail page ([d4949a5](https://github.com/paradisec-archive/raspbocrate/commit/d4949a58e0603dec6564d54ac1c074d1fcac7072))

# 1.0.0 (2026-02-06)


### Bug Fixes

* add pi user to docker group ([757dba0](https://github.com/paradisec-archive/raspbocrate/commit/757dba02fb250a6aaad92fc0baa2e5ab53745541))
* bad paths in image creation workflow ([346099e](https://github.com/paradisec-archive/raspbocrate/commit/346099e759b72b0b27110e9d50dd2f998689e9a7))
* broken apt-cache ([c258713](https://github.com/paradisec-archive/raspbocrate/commit/c25871399ede043710859130fc7a758564afa2d8))
* build paths ([f21c261](https://github.com/paradisec-archive/raspbocrate/commit/f21c2615f37b9bc4cd89ff1de56b168bb77b9e6c))
* config updates ([c1b0a94](https://github.com/paradisec-archive/raspbocrate/commit/c1b0a94c06045b42d891db3c173dd16e19a5b3b5))
* docker build ([d7c8536](https://github.com/paradisec-archive/raspbocrate/commit/d7c85365534eb691c117b3776d9e2fed44bfce94))
* docker build and country ([9a942fc](https://github.com/paradisec-archive/raspbocrate/commit/9a942fcd577dd339158b5450ffdf490e6904c25a))
* docker compose package name ([1cc5050](https://github.com/paradisec-archive/raspbocrate/commit/1cc5050d7c34e45239de6b13ef2f3529ec47f7c4))
* file paths ([77e50f8](https://github.com/paradisec-archive/raspbocrate/commit/77e50f816b355d222f5529aad2ba18abeea9f350))
* image creation permissions ([bf45242](https://github.com/paradisec-archive/raspbocrate/commit/bf45242783fcc081a1004b7a88a0460b437c7849))
* image path ([c8a407a](https://github.com/paradisec-archive/raspbocrate/commit/c8a407ae7b49b6dec54076f835b24eeb97651f4a))
* keyboard layout ([8191268](https://github.com/paradisec-archive/raspbocrate/commit/8191268067545c9758b31c1c4788ccd365dac408))
* keyboard layout ([c600390](https://github.com/paradisec-archive/raspbocrate/commit/c600390cab8df65fb153e4a2ddd574d53ca89a1b))
* liniting ([b14a4f4](https://github.com/paradisec-archive/raspbocrate/commit/b14a4f475590bf2c8abc955fcfd4a5bc600c19e5))
* make test image boot again on pi ([8b13eb6](https://github.com/paradisec-archive/raspbocrate/commit/8b13eb6de952365f3836097ddf436693b12e3476))
* on pi usb drive doesn't come up as hotplug ([5401177](https://github.com/paradisec-archive/raspbocrate/commit/540117751ff00a5b0293b90da088f6ae94c93287))
* pi docker compose config ([7f4cb4f](https://github.com/paradisec-archive/raspbocrate/commit/7f4cb4f089601e76770524bcdcefab45de7a7dbb))
* pi-gen fixes ([0cba5f5](https://github.com/paradisec-archive/raspbocrate/commit/0cba5f5cee697655bf9b38a382acaaf900948fb2))
* remove dotenv from raspbocapi ([af2dab4](https://github.com/paradisec-archive/raspbocrate/commit/af2dab4fc029d5108510c24a483c6d2d0d8e684f))
* rfkill needs to run earlier ([ae2ea68](https://github.com/paradisec-archive/raspbocrate/commit/ae2ea682efc1f0399e0fa60dc03b0978677fcc6c))
* set site URL for stiremap ([2b4d1af](https://github.com/paradisec-archive/raspbocrate/commit/2b4d1af6f878a776c2f2ba870f6fccd6000878b5))
* setup keyboard ([db8c239](https://github.com/paradisec-archive/raspbocrate/commit/db8c239e6dc1c36914b0b645468fcdd7540010be))
* tag docker images correctly ([441b5f0](https://github.com/paradisec-archive/raspbocrate/commit/441b5f07ae660c5d65c8933b33f4dafb64c02d5b))
* try building the image on arm ([514b740](https://github.com/paradisec-archive/raspbocrate/commit/514b740d44c9a8b28c81d7bf6c2e12214ae80bcc))
* typo ([83cefe7](https://github.com/paradisec-archive/raspbocrate/commit/83cefe73134bbf7600be189f642bcec6c60c1f99))


### Features

* add a base arocapi ([84b8add](https://github.com/paradisec-archive/raspbocrate/commit/84b8add527b8e67058cd5de357223377b5fc9d8f))
* add apt cache to speed up development ([a117bef](https://github.com/paradisec-archive/raspbocrate/commit/a117beffaea5570ad1c2334eb0ac8640b674e393))
* add base raspbocrate app ([e7e39e5](https://github.com/paradisec-archive/raspbocrate/commit/e7e39e5d525d4b4fb64efc723f97ba08539b81c8))
* add GitHub Actions workflow for Docker publishing ([03536df](https://github.com/paradisec-archive/raspbocrate/commit/03536df1e990ec8bbec67578395ab3c0183886eb))
* add GitHub workflow for Raspberry Pi image builds ([ae94e13](https://github.com/paradisec-archive/raspbocrate/commit/ae94e132d4e97076f0ec92f5c9da95a6e9971951))
* Dockerfile for raspbocrate ([6d03e69](https://github.com/paradisec-archive/raspbocrate/commit/6d03e69befb53dd8b368d6eba3463d6c045ba888))
* drive listing ([c267fc0](https://github.com/paradisec-archive/raspbocrate/commit/c267fc0dd4811f76e23ffb4ee87251ed9d02ddb9))
* **image-builder:** add WiFi access point configuration ([6d4488e](https://github.com/paradisec-archive/raspbocrate/commit/6d4488e0ab5a34ae98b2e4a3bda81285c844fa64))
* integrate oni-ui and upgrade arocapi to v2 ([cf2b9a2](https://github.com/paradisec-archive/raspbocrate/commit/cf2b9a293a8564c2f0c3bfb1363a7c9c88793258))
* move all generated files to a tmp directory ([3a7c800](https://github.com/paradisec-archive/raspbocrate/commit/3a7c800656f2ab0f53266cd9faf052be6ecd5f1f))
* test-image script ([6b07dc8](https://github.com/paradisec-archive/raspbocrate/commit/6b07dc8f5e24d02795ae783597b80737a94c8d3a))
* tree structure of rocrate ([a956c44](https://github.com/paradisec-archive/raspbocrate/commit/a956c446d21e443ede24f9eea4105de2a0c4a8e8))
* update raspocapi docker file ([8c41c4b](https://github.com/paradisec-archive/raspbocrate/commit/8c41c4be1a2af1dde1857baee3e2e5ab2b1a763c))
* **website:** add Astro-based documentation website ([5ef19c2](https://github.com/paradisec-archive/raspbocrate/commit/5ef19c20b66ef12630575843181f7705207d9ba5))
