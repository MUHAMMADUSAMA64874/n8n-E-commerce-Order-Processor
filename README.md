# E-commerce order processor for n8n

Check a shopping cart against a Google Sheets inventory. A complete order produces a packing list for the warehouse. A shortage or unknown product routes the order to the inventory manager. The workflow reads stock only. It does not reserve units or write stock changes back to Sheets.

## Try four orders offline

With Node.js 20 or later installed, run this command from a trusted checkout of the repository.

```sh
node --test test/orders.test.cjs
```

No installation, account or network access is required. The tests run the three JavaScript Function nodes from [the workflow export](madatory.json) with sample data. They also check the field names and routes in the workflow. They do not start n8n, send email or access Google Sheets.

[Sample inventory and requests](examples/orders.json) use five coffee mugs and two tea tins. Each order starts from that same inventory.

| Order | Status | Units on packing list | Units short | Destination |
| --- | --- | ---: | ---: | --- |
| Two mugs and two tea tins | `SUCCESS` | 4 | 0 | Warehouse |
| One mug and four tea tins | `PARTIAL_STOCK` | 1 | 2 | Inventory manager |
| Three mugs twice, with different spacing and case | `PARTIAL_STOCK` | 0 | 1 | Inventory manager |
| Two units of an unknown product | `PARTIAL_STOCK` | 0 | 2 | Inventory manager |

A product goes on the packing list only when its full requested quantity is available. The workflow combines repeated SKUs before checking stock and keeps the original order lines in the fulfillment record. It counts only the missing units as a shortage.

## Prepare an inactive n8n import

The original export contains settings for its source instance. Generate a disconnected copy before importing.

```sh
node tools/prepare-import.cjs
```

This creates `order-demo.local.json` without copying credentials, original destinations, notes or webhook IDs. The script refuses to overwrite an existing copy. It leaves the original export unchanged.

1. Import **order-demo.local.json** into an isolated n8n workspace that supports the legacy Function and Google Sheets nodes. Keep the workflow inactive.
2. For an offline exercise, use the automated tests above. For an integration test, use only test accounts. In **Get Inventory**, select a disposable spreadsheet and a test credential. Set columns A through C to `SKU`, `Product Name` and `Stock` in that order. Add one row per SKU using the values in the [sample inventory](examples/orders.json).
3. Both Gmail nodes point to `demo@example.invalid`. Before an integration run, configure each with a test credential and an inbox you control. **A successful integration test sends one email.** Leave the workflow inactive and use the webhook test URL only.
4. On **Order Webhook**, listen for a test event. In a GET request to its test URL, set the query parameter `items` to the JSON array below. Use your HTTP client's query parameter editor to encode the array once. Do not send a JSON body or the entire fixture file.

```json
[{"sku":"MUG-01","qty":1},{"sku":"TEA-02","qty":4}]
```

The result should contain `status` equal to `PARTIAL_STOCK`, a `message` about the shortage and a generated `orderId` beginning with `ORD-`. The order should go to the inventory test inbox. A missing parameter, malformed JSON, an empty list, a blank SKU or an invalid quantity stops the parser before inventory lookup. These errors do not use the success response format.

## How the workflow routes orders

```mermaid
flowchart TD
    A[Order Webhook] --> B[Parse Order Items]
    B --> C[Get Inventory]
    C --> D[Inventory Check]
    D --> E{All Items In Stock?}
    E -->|Yes| F[Process Order]
    E -->|No| F
    F --> G{Check Stock Status}
    G -->|SUCCESS| H[Email Warehouse Team]
    G -->|PARTIAL_STOCK| I[Email Inventory Manager]
    H --> J[Respond to Webhook]
    I --> J
```

<details>
<summary>Original workflow screenshots</summary>

[Inventory](inventory.png) · [Packing list](orderfullfill.png) · [Stock alert](urgentstock.png) · [Webhook response 1](webhok%20status1.png) · [Webhook response 2](webhok%20status2.png)

![Workflow overview](workflow.png)

</details>

## 🎥 Demo Video

<p align="center">
  <!-- Thumbnail -->
  <img src="https://img.freepik.com/free-vector/video-player-template-with-play-button_23-2148295100.jpg"
       alt="Workflow Demo Thumbnail" width="640" style="border-radius:12px;"/>
</p>

<p align="center">
  <!-- Play button link -->
  <a href="https://drive.google.com/file/d/15bqym7sQ8mlB7Xq0pf7rTLKltQKfQTZe/preview" target="_blank"
     style="font-size:20px; text-decoration:none; font-weight:bold;">
    ▶ Watch Video
  </a>
</p>
