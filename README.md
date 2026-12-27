# 여행 가계부

여행에서 쓴 돈을 버튼으로 적는 웹앱입니다. 여행을 만들 때 나라를 고르면(14곳) 지폐 버튼과 환율이 그 나라 돈으로 바뀝니다. 주소: https://haru50004-create.github.io/vietnam-gagyebu/

- 인터넷이 없어도 열리고 적을 수 있습니다. 기록은 폰에 먼저 저장되고, 구글로 로그인하면 인터넷이 될 때 파이어베이스에 올라갑니다.
- 환율은 앱을 열 때 자동으로 받습니다.
- 여행 화면의 백업 파일로 기록을 옮길 수 있습니다. 실제 기록이 든 백업 파일은 이 저장소에 올리지 마세요. 누구나 볼 수 있습니다.

## 파일

| 파일 | 하는 일 |
|---|---|
| `index.html` | 앱 화면과 기능 |
| `firebase-config.js` | 파이어베이스 설정값 (`null`이면 폰에만 저장) |
| `firestore.rules` | 본인만 자기 기록을 보게 하는 규칙. 파이어베이스 콘솔에 직접 붙여 넣어야 적용됩니다. |
| `sw.js` | 인터넷 없이 열리게 하는 부분 |
| `src/firebase.js` | `firebase.js`의 원본. 고친 뒤 `npm install && npm run build` |

국기 그림은 [flag-icons](https://github.com/lipis/flag-icons)(MIT)를 썼습니다.
