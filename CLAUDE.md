# 라켓노트 (racket-note)

이 저장소는 `functional-site-builder` 스킬(사용자 전역, `~/.claude/skills/functional-site-builder/`)의 방법론을 따르는 계산기형 사이트다. **작업 전 관련 있는 스킬 세부 파일을 먼저 참고할 것** — 예: CSS 작업은 `04-design-system.md`, 계산 로직은 `03-implementation.md`, 배포는 `09-multisite-deploy.md`.

## 이 사이트만의 사실
- **클러스터**: 주제리서치_국내_20260709.csv 2위 — 테니스 장비(스트링·그립·라켓) 선택 가이드
- **컨셉**: 계산기 4종 — (1) 스트링 텐션 추천 (2) 스트링 교체 주기 (3) 그립 사이즈 추천 (4) 라켓 선택 가이드. 사용자 확인 하에 "추천 4종" 구성으로 확정(테니스엘보 자가진단 등 YMYL 성격 항목은 제외).
- **GitHub 저장소**: `echochip84/racket-note` (public) — https://github.com/echochip84/racket-note
- **도메인**: 미구매, `__DOMAIN__` 플레이스홀더 상태
- **애드센스**: 기존 승인 계정 재사용 예정, pub-9763908781879859 (ads.txt에 이미 배치됨)
- **배포 상태**: 로컬 커밋·GitHub push 완료(master 브랜치), **Cloudflare 배포는 아직 보류**(사용자 명시 요청 대기)
- **테스트**: `cd site && node --test tests/calculator.test.js` — 17건 전부 통과 확인됨
- **디자인**: 월급노트/산타임 시스템 재사용, accent hue만 95(테니스공 라임그린)로 변경
- **로그인**: 이 사이트는 1회성 조회형 계산기라 무로그인 기본 원칙 유지(02-architecture.md 4.1 대상 아님)
- **로컬 미리보기**: `C:\웹페이지\.claude\launch.json`에 "racketnote"(포트 8790) 설정 추가됨

## 진행 상황
- rates.js(경험칙 기준값) + calc-core.js(4개 계산기 순수함수) + 단위테스트 17건 전부 통과
- 계산기 4개 페이지 + 법적페이지(privacy/terms/about/contact) + 404 + SEO 인프라(robots/sitemap/ads.txt/_headers/llms.txt) 구현 완료
- 프리뷰로 4개 계산기 초기값·정렬 기능·법적 페이지 전부 실측 검증 완료
- git init/commit/push 완료. 아티클(추가 SEO 콘텐츠)은 미착수 — 필요 시 다음 작업

## 이 사이트만의 예외/특이사항
- 이 사이트가 다루는 스트링 텐션·그립 사이즈·라켓 스펙은 법령이나 단일 공식 규격이 있는 영역이 아니다. 참고 자료·출처 섹션과 면책조항에서 "경험칙 기반 추천 범위"임을 명확히 표시한다(월급노트의 법령 기반 계산과 다른 성격).
