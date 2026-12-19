# 模試成績管理・ランキング

受験生が模試の成績を管理し、ランキングを確認するためのアプリです。初期構成ではトップ、模試一覧、ランキングの3ページと、API・データベースの接続状態を表示します。トップの表示名フォームは入力検証と画面上のプレビューに使えます。入力はブラウザのメモリに保持します。

## 技術スタック

- 開発環境は Node.js 24 LTS、pnpm workspace、TypeScript strict、ESLint、Prettier。
- Web は React、Vite、TanStack Router のファイルベースルーティング、TanStack Query、Zustand、React Hook Form、Zod、Tailwind CSS、shadcn/ui。
- API は NestJS、TypeORM、PostgreSQL、Nest Config、Swagger、class-validator、class-transformer。
- API 契約は OpenAPI、openapi-typescript、openapi-fetch。テストは Node.js のテストランナーと Vitest・Testing Library。
- 開発用 DB は Docker Compose。CI は GitHub Actions。

## ディレクトリ構成

```text
exam-ranking/
├── apps/
│   ├── web/              # React、ルート、UI、Web テスト
│   └── api/              # NestJS、DB 設定、マイグレーション、Dockerfile
├── packages/
│   ├── api-client/       # OpenAPI 仕様、生成された型、型付きクライアント
│   └── config/           # 共通 ESLint と TypeScript 設定
├── .github/workflows/    # CI
├── docker-compose.yml
├── .env.example
├── pnpm-workspace.yaml
└── pnpm-lock.yaml
```

## 必要なツールと初期セットアップ

- Git、Node.js `24.24.0`（`.nvmrc`）、pnpm `10.34.10`（ルートの `packageManager`）
- Docker Engine または Docker Desktop と Docker Compose v2
- ローカル DB 用のランダムなパスワードを生成するための OpenSSL

すでに `.env` がある場合は、その設定を引き続き使えます。初回は次をルートで実行します。

```sh
nvm install
nvm use
npm install --global pnpm@10.34.10
pnpm install --frozen-lockfile
(umask 077 && set -C && password=$(openssl rand -hex 24) && sed "s/replace-with-random-hex/$password/g" .env.example > .env)
pnpm db:up
pnpm db:migrate
pnpm dev
```

`nvm` を使わない場合も、Node.js のバージョンは `.nvmrc` に合わせてください。Web は [http://localhost:5173](http://localhost:5173)、API は [http://localhost:3000/api/health](http://localhost:3000/api/health) で確認できます。開発サーバーは端末の Ctrl+C で停止します。

## 環境変数

ルートの `.env` を使用します。ホストから明示して起動した環境変数は `.env` より優先されます。`.env` は Git の除外対象です。

| 変数                                                | 用途                                                                                                          |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `POSTGRES_USER`、`POSTGRES_DB`、`POSTGRES_PASSWORD` | Docker Compose が DB の初回起動時に使う設定                                                                   |
| `POSTGRES_PORT`                                     | ホスト側に公開する PostgreSQL のポート。変更時は `DATABASE_URL` のポートも合わせる                            |
| `NODE_ENV`                                          | `development`、`test`、`production` のいずれか                                                                |
| `PORT`                                              | NestJS のリッスンポート。ローカルの既定値は `3000`                                                            |
| `DATABASE_URL`                                      | API とマイグレーションが使う PostgreSQL 接続文字列                                                            |
| `DATABASE_SSL_MODE`                                 | ローカルでは `disable`、Neon では証明書・ホスト名を検証する `verify-full`。本番で未指定の場合は `verify-full` |
| `CORS_ORIGINS`                                      | Web の許可 Origin。複数ある場合は末尾スラッシュなしでコンマ区切り                                             |
| `VITE_API_BASE_URL`                                 | ブラウザに公開される API の Origin。例は `http://localhost:3000`                                              |

DB ユーザー、パスワード、DB 名を変更するときは `DATABASE_URL` にも反映します。API の `NODE_ENV` は起動環境から設定できます。Vite の `VITE_` 変数はブラウザへの公開値です。DB の接続情報と秘密情報は API 側の環境変数に設定します。

## Docker Compose とマイグレーション

`pnpm db:up` で PostgreSQL を起動し、`docker compose ps` で状態を表示できます。`pnpm db:down` で停止してコンテナを削除します。DB のデータは名前付きボリュームに保持されます。

```sh
# 変更内容を記述する空のマイグレーションを作成
pnpm --filter @exam-ranking/api exec typeorm migration:create src/database/migrations/AddExams

# コンパイルし、未適用のマイグレーションを実行
pnpm db:migrate

# 適用状況の確認
pnpm --filter @exam-ranking/api exec typeorm migration:show -d dist/database/data-source.js
```

TypeORM の `synchronize` は無効です。初期 API はアプリケーションテーブルを使わないため、初回は TypeORM のマイグレーション管理テーブルのみ作成されます。実行済みの変更を戻す必要がある場合は、API パッケージで `typeorm migration:revert` を同じデータソースに対して実行します。

## Swagger と API 型

- [Swagger UI](http://localhost:3000/api/docs) と [OpenAPI JSON](http://localhost:3000/api/docs-json)。
- `GET /api/health/live` は API プロセスの稼働状態を HTTP 200 で返します。
- `GET /api/health` は PostgreSQL に対して疎通確認を行います。正常時は HTTP 200、DB に接続できない場合は HTTP 503 を返します。JSON の `app` と `database` でそれぞれの状態を確認できます。
- DTO やルートを変更したら `pnpm api:generate` を実行し、`packages/api-client/openapi.json` と `packages/api-client/src/schema.d.ts` をソースと一緒にコミットします。生成時は DB 接続が不要です。

## テスト・ビルド

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm format
```

`pnpm format:check` で差分を作らず書式を確認できます。ルートファイルを追加・変更したときは Vite の起動またはビルドで `apps/web/src/routeTree.gen.ts` を生成し、一緒にコミットします。GitHub Actions は Pull Request と `main` への push で、ロックファイルを使ったインストール、Lint、型チェック、テスト、ビルド、OpenAPI 生成ファイルの差分確認を実行します。

API イメージはモノレポのルートをビルドコンテキストにします。

```sh
docker build -f apps/api/Dockerfile -t exam-ranking-api .
```

イメージは非 root ユーザーで起動し、`0.0.0.0` の `PORT`（既定値 `8080`）でリッスンします。コンテナから Compose の DB に接続する場合は `exam-ranking_default` ネットワークを使い、コンテナに渡す `DATABASE_URL` のホストを `postgres`、ポートを `5432` に設定します。

## 将来のデプロイ構成

| 対象 | 配置先           | 設定                                                                                                                                                                          |
| ---- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Web  | Vercel           | Root Directory は `apps/web`、フレームワークは Vite。ワークスペースのルートのロックファイルと共有パッケージを使用し、`VITE_API_BASE_URL` に API の HTTPS Origin を設定        |
| API  | Google Cloud Run | ルートから `apps/api/Dockerfile` をビルド。Cloud Run 用のイメージは `linux/amd64` を含める。Cloud Run が提供する `PORT`、許可 Origin、Secret Manager の DB 接続文字列を使用   |
| DB   | Neon PostgreSQL  | `DATABASE_SSL_MODE=verify-full` を設定。マイグレーションはリリース時に API コンテナの `node node_modules/typeorm/cli.js migration:run -d dist/database/data-source.js` を実行 |

クラウドの接続情報とデプロイ用認証情報は開発者の環境やクラウドのシークレット管理機能で設定します。
