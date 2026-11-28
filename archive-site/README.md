# あなた色写真展 アーカイブ

アーカイブ用Workerは、会場で診断が確定した結果の一覧と詳細を配信します。結果ページ用Workerのサービスバインディングを通じて、掲載内容と配布許可済みの写真を読み取ります。

## ローカル確認

```sh
pnpm build
pnpm build:results
pnpm build:archive
```

結果ページ用Workerはループバックで起動します。

```sh
pnpm exec wrangler dev --config wrangler.jsonc --local --ip 127.0.0.1 --port 5176 --inspector-port 9230
```

別のターミナルでアーカイブ用Workerを起動します。

```sh
pnpm preview:archive
```

`http://localhost:5175/` を開きます。ローカルのWorkers KVが空の場合は、掲載結果がまだない旨を表示します。

## 公開

1. `docs/SPEC.md` の14章に従って、写真部のCloudflareアカウントに結果ページ用Worker `dpc-school-festival` をデプロイします。会場側の `PUBLIC_ORIGIN`、公開終了日時、KV、`RESULTS_UPLOAD_TOKEN` を設定します。
2. 写真カタログの配布許可と作者クレジットを確認します。変更した場合は結果ページ用Workerを再デプロイします。
3. 連携コードを `production` へ反映し、Cloudflare Workers Buildsで `pnpm build:archive` と `pnpm exec wrangler deploy --config wrangler.archive.jsonc` を実行します。
4. 会場サーバーを新しいビルドで起動し、通し診断で個別結果のQRを開けることと、アーカイブでニックネームを検索して写真を開けることを確認します。

公開先は [あなた色写真展 アーカイブ](https://anatairo-archive-2026.syashinbu-at-dhu.workers.dev/) です。作業ブランチで変更を確認し、公開指示後に `production` へマージします。
