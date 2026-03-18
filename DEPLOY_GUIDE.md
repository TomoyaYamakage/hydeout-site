# HYDEOUT, Inc. — Netlify デプロイ & お名前.com DNS 移管ガイド

作成日: 2026-03-18
対象: `www.hydeout.jp` → Netlify への移管

---

## 全体フロー

```
① GitHubにリポジトリ作成・コードをpush
   ↓
② Netlifyにサイトを登録（無料）
   ↓
③ NetlifyでカスタムドメインをAdd
   ↓
④ お名前.comのDNS設定を変更（CNAME）
   ↓
⑤ DNS反映確認（最大48時間）
   ↓
⑥ Netlify SSL自動発行を確認
   ↓
⑦ 動作確認 → WIX解約
```

---

## STEP 1 — GitHub リポジトリ作成

### 1-1. GitHubアカウント
- https://github.com にアクセス
- アカウントがなければ無料登録

### 1-2. リポジトリ作成
1. GitHub右上の「+」→「New repository」
2. Repository name: `hydeout-site`（任意）
3. Public / Private どちらでもOK
4. 「Create repository」クリック

### 1-3. ファイルをpush

```bash
# Git for Windowsのターミナル（Git Bash）で実行
cd C:/Users/tyama/hydeout-site

git init
git add .
git commit -m "Initial commit: HYDEOUT site"
git branch -M main
git remote add origin https://github.com/【あなたのGitHubユーザー名】/hydeout-site.git
git push -u origin main
```

---

## STEP 2 — Netlify にサイトを登録

1. https://app.netlify.com にアクセス（Googleアカウントでログイン可）
2. 「Add new site」→「Import an existing project」
3. 「GitHub」を選択
4. リポジトリ `hydeout-site` を選択
5. 設定確認:
   - **Branch**: `main`
   - **Build command**: *(空白のまま)*
   - **Publish directory**: `.`（ドット1つ）
6. 「Deploy site」クリック
7. しばらくするとランダムなURL（例: `https://amazing-pasteur-abc123.netlify.app`）でサイトが公開される

---

## STEP 3 — Netlifyにカスタムドメインを設定

1. Netlifyのサイトダッシュボード → 「Domain management」
2. 「Add a domain」→ `www.hydeout.jp` と入力 → 「Verify」
3. `hydeout.jp`（wwwなし）も追加すると良い
4. Netlifyが表示する**DNS設定値**をメモする（次のSTEPで使用）

Netlifyが案内する値は通常:
```
CNAME  www   →  【サイト名】.netlify.app
A      @     →  75.2.60.5
```

---

## STEP 4 — お名前.com DNS設定変更

⚠️ **WIXが現在DNSを管理している場合は、WIXのネームサーバーからお名前.comのネームサーバーに戻す必要があります**

### 4-1. お名前.comにログイン
- https://www.onamae.com → ログイン
- 「ドメイン」→ `hydeout.jp` を選択

### 4-2. ネームサーバーの確認・変更
- 「ネームサーバーの設定」を確認
- WIXのネームサーバー（`ns1.wixdns.net` 等）が設定されている場合：
  - 「お名前.comのネームサーバー（初期設定）」に戻す
  - 例: `01.dnsv.jp` / `02.dnsv.jp`

### 4-3. DNS レコード設定
「DNS設定/転送設定」→「DNS レコード設定を利用する」

| タイプ | ホスト名 | VALUE | TTL |
|--------|----------|-------|-----|
| CNAME  | www      | 【Netlifyサイト名】.netlify.app. | 3600 |
| A      | @（空白）| 75.2.60.5 | 3600 |

> ⚠️ 既存のWIXのAレコードやCNAMEが残っている場合は削除してから追加する

### 4-4. 保存
「確認画面へ進む」→「設定する」

---

## STEP 5 — DNS反映待ち

- DNS変更は **最短数分〜最大48時間** で反映
- 反映確認コマンド（Git Bash で実行）:
  ```bash
  nslookup www.hydeout.jp
  # または
  ping www.hydeout.jp
  ```
- 以下のサイトでも確認できる:
  https://www.whatsmydns.net/#CNAME/www.hydeout.jp

---

## STEP 6 — SSL (HTTPS) 確認

DNS反映後、Netlifyダッシュボードに戻る:
1. 「Domain management」→「HTTPS」セクション
2. 「Verify DNS configuration」をクリック
3. 「Let's Encrypt certificate」が自動発行される（通常5分以内）
4. 🔒 `https://www.hydeout.jp` でアクセスできることを確認

---

## STEP 7 — 動作確認チェックリスト

本番URL (`https://www.hydeout.jp`) で以下を確認:

- [ ] TOPページが正しく表示される
- [ ] ナビゲーションの全リンクが機能する（Business / Bio / Company / Contact）
- [ ] ヒーローのオービタルアニメーションが動作する
- [ ] コンタクトフォームが送信できる（Netlify Formsで受信されているか確認）
- [ ] `https://` でアクセスできる（HTTPSが有効）
- [ ] `http://www.hydeout.jp` → `https://www.hydeout.jp` にリダイレクトされる
- [ ] `/about` → `/bio.html` にリダイレクトされる（_redirectsファイル）
- [ ] スマートフォン表示が崩れていない

---

## Netlify Forms — 問い合わせ確認方法

1. Netlifyダッシュボード → 「Forms」タブ
2. フォーム名「contact」が表示されていれば設定完了
3. 送信があると通知メールが届く（設定方法: Forms → Notifications）

---

## WIX 解約タイミング

✅ 以下がすべて確認できてから解約する:

1. `https://www.hydeout.jp` が正常に表示される
2. フォームが機能している
3. 問題なく数日運用できた

**WIX解約手順:**
- WIXログイン → 「プレミアムプラン」→「プランをキャンセル」
- ドメイン接続を解除してから解約

---

## トラブルシューティング

| 症状 | 原因・対処 |
|------|-----------|
| サイトが表示されない | DNS反映待ち。48時間待つ |
| 古いWIXサイトが表示される | ブラウザキャッシュをクリア（Ctrl+Shift+R）|
| HTTPSエラー | Netlifyダッシュボードで「Renew certificate」|
| フォームが届かない | Netlify → Forms でフォームが認識されているか確認。`data-netlify="true"` が必要 |
| CSSが崩れている | GitHubのpushにcssフォルダが含まれているか確認 |

---

## 緊急時の切り戻し

問題が発生した場合、お名前.comのDNSをWIXのネームサーバーに戻せばWIXサイトに切り戻し可能です。
