# Raxnet Application with Cloudflare Worker Backend

This guide will walk you through setting up the Cloudflare Worker backend for your Raxnet application. This moves the app's data from the browser's `localStorage` to a persistent, serverless backend.

## Prerequisites

- A free [Cloudflare account](https://dash.cloudflare.com/sign-up).
- The code provided in the update.

## Setup Instructions

Follow these steps carefully to deploy your backend and connect it to the frontend.

### Step 1: Create the Cloudflare Worker

1.  Log in to your Cloudflare dashboard.
2.  In the left-hand sidebar, navigate to **Workers & Pages**.
3.  Click **Create application**, then select the **Workers** tab and click **Create worker**.
4.  Give your worker a unique name (e.g., `raxnet-backend`). This will be part of its URL.
5.  Click **Deploy**.
6.  After a moment, you'll be taken to the worker's management page. Click **Edit code**.
7.  A code editor will appear with some default "Hello World" code. **Delete all the existing code.**
8.  Open the `worker/index.ts` file from the files I provided. Copy its entire content.
9.  Paste the copied code into the Cloudflare editor.
10. Click **Save and deploy** in the top right.

### Step 2: Create a KV Namespace

Your worker needs a place to store the application's data. We'll use Cloudflare's Key-Value (KV) store for this.

1.  In the sidebar, go back to **Workers & Pages**.
2.  Select the **KV** tab.
3.  Click **Create a namespace**.
4.  Enter a name for your namespace, for example, `RAXNET_DB`.
5.  Click **Add**.

### Step 3: Bind the KV Namespace to Your Worker

Now, you need to tell your worker that it has permission to access the KV namespace you just created.

1.  Navigate back to your worker's page (**Workers & Pages** -> select `raxnet-backend`).
2.  Go to the **Settings** tab.
3.  Select the **Variables** sub-menu.
4.  Scroll down to **KV Namespace Bindings** and click **Add binding**.
5.  Fill in the fields:
    -   **Variable name:** `RAXNET_KV` (This MUST be exactly this name, as the worker code expects it).
    -   **KV namespace:** Select the `RAXNET_DB` namespace you created in the previous step.
6.  Click **Save**. A message will appear telling you that the changes have been saved but not yet deployed.
7.  Navigate back to your worker's main page (the "Analytics" or "Overview" tab) and click **Deploy** or go to the code editor and click **Save and deploy** again to apply the binding.

### Step 4: Configure the Frontend

The final step is to tell your frontend application where to find its new backend.

1.  On your worker's page in the Cloudflare dashboard, you will see its URL at the top, under the worker's name. It will look something like `https://raxnet-backend.your-subdomain.workers.dev`. Copy this URL.
2.  Open the `constants.ts` file in your frontend project.
3.  Find the following line:
    ```javascript
    export const WORKER_BASE_URL = 'https://your-worker-name.your-subdomain.workers.dev';
    ```
4.  **Replace the placeholder URL** with the actual URL you copied from your Cloudflare worker.
5.  Save the `constants.ts` file.

## You're Done!

That's it! Your application is now configured to use a persistent, serverless backend. When you run the app for the first time, it will automatically populate the KV store with the default data. All user progress, tasks, and transactions will now be saved securely in your Cloudflare account.
