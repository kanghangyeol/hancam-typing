# UI 장면 이미지 넣는 법

GPT로 만든 장면 이미지는 바이너리 파일이라 코드 스냅샷에 포함되지 않습니다.
아래 표대로 원본 파일을 이 폴더(`public/ui/`)에 복사하고 이름을 바꾸면
코드의 `/ui/*.webp` 경로와 바로 연결됩니다. 가로 1280px, WebP 품질 80 정도를 권장합니다.

| 원본 파일 | 넣을 이름 |
|---|---|
| UI_Part_2/start_screen.webp | `start_screen.webp` |
| UI_Part_2/base_screen.webp | `base_screen.webp` |
| UI_Part_1/main_menu.webp | `main_menu.webp` |
| UI_Part_1/game_selection.webp | `game_selection.webp` |
| UI_Part_1/typing_practice.webp | `typing_practice.webp` |
| UI_Part_2/character_selection.webp | `character_selection.webp` |
| UI_Part_2/leaderboard.webp | `leaderboard.webp` |
| UI_Part_1/profile_records.webp | `profile_records.webp` |
| UI_Part_2/pin_entry.webp | `pin_entry.webp` |
| UI_Part_2/settings_v1.webp | `settings_v1.webp` |
| UI_Part_2/settings_v2.webp | `settings_v2.webp` |
| UI_Part_1/victory.webp | `victory.webp` |
| UI_Part_1/photo_quiz.webp | `photo_quiz.webp` |
| UI_Part_1/archery.webp | `archery.webp` |
| UI_Part_2/monkey_coconut.webp | `monkey_coconut.webp` |
| soccer_new.png | `soccer.webp` (WebP로 변환) |
| UI_Part_2/volleyball.webp | `volleyball.webp` |
| UI_Part_1/maze.webp | `maze.webp` |
| red_light_green_light_new.png | `red_light_green_light.webp` (WebP로 변환) |

이미지가 없어도 사이트는 하늘색 배경으로 동작합니다.
Vercel 배포 전에 이 파일들을 Git에 커밋해야 배포 화면에 장면이 보입니다.
