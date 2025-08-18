# 🛒 E-commerce Order Processor (n8n Workflow)

The **E-commerce Order Processor** is an automated workflow built in **[n8n](https://n8n.io/)** that streamlines order fulfillment for online stores.  
It validates incoming orders, checks inventory, generates packing lists, and notifies the warehouse/inventory teams automatically.

---

## 🚀 Features

- ✅ **Webhook Trigger** – Receives new order requests in real time.  
- ✅ **Order Validation** – Ensures all items have valid `SKU` and `qty`.  
- ✅ **Google Sheets Integration** – Uses a Google Sheet as the live inventory database.  
- ✅ **Inventory Check** – Matches ordered items with available stock.  
- ✅ **Dynamic Decision Making** – Detects stock shortages and classifies orders.  
- ✅ **Email Notifications** –  
  - Sends **packing list** to the warehouse team (if all items are in stock).  
  - Sends **stock alerts** to the inventory manager (if items are missing).  
- ✅ **Webhook Response** – Returns a structured JSON response with status & order ID.

---

## ⚙️ Workflow Overview

### Core Steps

1. **Order Webhook** → Receives incoming order (`items` parameter).  

2. **Parse Order Items** → Validates and structures order items.  

3. **Get Inventory** → Reads stock data from Google Sheets.  
   ![Inventory](https://github.com/MUHAMMADUSAMA64874/n8n-E-commerce-Order-Processor/blob/main/inventory.png)

4. **Inventory Check** → Compares requested vs. available stock.  

5. **All Items In Stock?** → IF condition to branch logic.  

6. **Email Notifications** →  
   - `Email Warehouse Team` (all items in stock).  
     ![Order Fulfillment](https://github.com/MUHAMMADUSAMA64874/n8n-E-commerce-Order-Processor/blob/main/orderfullfill.png)  
   - `Email Inventory Manager` (stock shortages).  
     ![Urgent Stock](https://github.com/MUHAMMADUSAMA64874/n8n-E-commerce-Order-Processor/blob/main/urgentstock.png)

7. **Respond to Webhook** → Sends back a JSON response.  
   ![Webhook Status 1](https://github.com/MUHAMMADUSAMA64874/n8n-E-commerce-Order-Processor/blob/main/webhok%20status1.png)  
   ![Webhook Status 2](https://github.com/MUHAMMADUSAMA64874/n8n-E-commerce-Order-Processor/blob/main/webhok%20status2.png)

---

## 📊 Workflow Diagram (Simplified)

![Workflow](https://github.com/MUHAMMADUSAMA64874/n8n-E-commerce-Order-Processor/blob/main/workflow.png)

---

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



```mermaid
flowchart TD
    A[Order Webhook] --> B[Parse Order Items]
    B --> C[Get Inventory]
    C --> D[Inventory Check]
    D --> E{All Items In Stock?}
    E -->|Yes| F[Email Warehouse Team]
    E -->|No| G[Email Inventory Manager]
    F --> H[Respond to Webhook]
    G --> H[Respond to Webhook]
