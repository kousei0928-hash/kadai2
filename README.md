# Vercel Webhook + Frontend

`GET /api/notify?q=...` で受け取った文字列を Slack Incoming Webhook に通知する最小構成です。

## 構成

- `api/notify.js`
- `index.html`
- `server.js` (ローカル動作確認用)

## 環境変数

必須:

- `SLACK_WEBHOOK_URL`

例 (`.env.local`):

```env
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/xxxxx/yyyyy/zzzzz
```

注意:

- Webhook URL はコードやGitHubに直書きしない
- `.env.local` はローカル専用

## ローカル動作確認

1. `.env.local` を作成して `SLACK_WEBHOOK_URL` を設定
2. サーバー起動

```bash
npm start
```

3. ブラウザで `http://127.0.0.1:3000` を開く
4. テキスト入力して送信ボタンを押す
5. Slack に通知されることを確認

API 直接確認:

```bash
curl "http://127.0.0.1:3000/api/notify?q=hello"
```

成功レスポンス例:

```json
{"ok":true,"message":"Slack notification sent","q":"hello"}
```

## Vercel デプロイ時の設定

1. Vercel プロジェクトを作成してこのリポジトリを紐付け
2. Project Settings > Environment Variables で `SLACK_WEBHOOK_URL` を追加
3. Production / Preview / Development に必要な環境を選択して保存
4. 再デプロイ

デプロイ後確認:

- `https://<your-domain>/api/notify?q=hello` を開いて JSON が返ること
- `https://<your-domain>/` から送信して Slack 通知されること

## 補足

- フロントが Next.js / Vite React の場合でも、呼び出し先を `/api/notify?q=${encodeURIComponent(q)}` にすれば同じ API を利用できます。
