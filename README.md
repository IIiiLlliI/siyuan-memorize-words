# SiYuan Simple Vocabulary Drill

Adds two small features to the table block: column blur and row shuffle, for painless vocabulary memorization.

## Features

1. **Blur the current column**: Click a cell in the target table, then click the eye button in the document breadcrumb toolbar. Hover over a blurred cell to temporarily reveal it.
   ![Vocabulary table blur demo](assets/siyuan-列模糊演示.gif)
2. **Shuffle data rows**: Click a cell in the target table, then click the refresh button in the breadcrumb toolbar. Each row moves as a whole, and the operation is a SiYuan transaction, so it supports undo.
   ![Vocabulary table shuffle demo](assets/siyuan-行打乱演示.gif)

Blurring is a visual effect only, not encryption. The blur state is kept only in the plugin's runtime memory and is cleared when the plugin is reloaded.

## Installation and Build

Install from the SiYuan Bazaar, or manually install `package.zip` from the GitHub Release. To build from source you need Node.js and pnpm:

```sh
pnpm install
pnpm build
```

The package is generated at `dist/package.zip`.
