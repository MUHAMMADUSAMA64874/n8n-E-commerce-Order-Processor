# 🛒 E-commerce Order Processor (n8n Workflow)

The **E-commerce Order Processor** is an automated workflow built in
**[n8n](https://n8n.io/)** that streamlines order fulfillment for online
stores.\
It validates incoming orders, checks inventory, generates packing lists,
and notifies the warehouse/inventory teams automatically.

------------------------------------------------------------------------

## 🚀 Features

-   ✅ **Webhook Trigger** -- Receives new order requests in real time.\
-   ✅ **Order Validation** -- Ensures all items have valid `SKU` and
    `qty`.\
-   ✅ **Google Sheets Integration** -- Uses a Google Sheet as the live
    inventory database.\
-   ✅ **Inventory Check** -- Matches ordered items with available
    stock.\
-   ✅ **Dynamic Decision Making** -- Detects stock shortages and
    classifies orders.\
-   ✅ **Email Notifications** --
    -   Sends **packing list** to the warehouse team (if all items are
        in stock).\
    -   Sends **stock alerts** to the inventory manager (if items are
        missing).\
-   ✅ **Webhook Response** -- Returns a structured JSON response with
    status & order ID.

------------------------------------------------------------------------

## ⚙️ Workflow Overview

### Core Steps

1.  **Order Webhook** → Receives incoming order (`items` parameter).\
    ![Webhook Status
    1](https://github.com/MUHAMMADUSAMA64874/n8n-E-commerce-Order-Processor/blob/main/webhok%20status%201.png)

2.  **Parse Order Items** → Validates and structures order items.

3.  **Get Inventory** → Reads stock data from Google Sheets.\
    ![Inventory](https://github.com/MUHAMMADUSAMA64874/n8n-E-commerce-Order-Processor/blob/main/inventory.png)

4.  **Inventory Check** → Compares requested vs. available stock.

5.  **All Items In Stock?** → IF condition to branch logic.\
    ![Mandatory](https://github.com/MUHAMMADUSAMA64874/n8n-E-commerce-Order-Processor/blob/main/madatory.png)

6.  **Process Order** → Creates detailed fulfillment record.\
    ![Order
    Fulfillment](https://github.com/MUHAMMADUSAMA64874/n8n-E-commerce-Order-Processor/blob/main/orderfullfill.png)

7.  **Check Stock Status** → Decides if order is `SUCCESS` or
    `PARTIAL_STOCK`.\
    ![Webhook Status
    2](https://github.com/MUHAMMADUSAMA64874/n8n-E-commerce-Order-Processor/blob/main/webhok%20status2.png)

8.  **Email Notifications** →

    -   `Email Warehouse Team` (all items in stock).\
    -   `Email Inventory Manager` (stock shortages).\
        ![Urgent
        Stock](https://github.com/MUHAMMADUSAMA64874/n8n-E-commerce-Order-Processor/blob/main/urgentstock.png)

9.  **Respond to Webhook** → Sends back a JSON response.

------------------------------------------------------------------------

## 📊 Workflow Diagram (Simplified)

![Workflow](https://github.com/MUHAMMADUSAMA64874/n8n-E-commerce-Order-Processor/blob/main/workflow.png)

``` mermaid
flowchart TD
    A[Order Webhook] --> B[Parse Order Items]
    B --> C[Get Inventory]
    C --> D[Inventory Check]
    D --> E{All Items In Stock?}
    E -->|Yes| F[Process Order]
    E -->|No| F[Process Order]
    F --> G[Check Stock Status]
    G -->|SUCCESS| H[Email Warehouse Team]
    G -->|PARTIAL_STOCK| I[Email Inventory Manager]
    H --> J[Respond to Webhook]
    I --> J[Respond to Webhook]
```
