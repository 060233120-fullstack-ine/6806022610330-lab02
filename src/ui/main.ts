// หน้าจอ: DOM และ event (CP5–CP6)
// main.ts ไม่มีกฎของระบบเอง ทุกปุ่มเรียกฟังก์ชันใน borrowRules.ts
// ลำดับทุกครั้ง: event → กฎ → saveItems → render
import type { Equipment } from "../types";
import { loadItems, saveItems } from "../data/store";
import {
  listAvailable,
  borrowItem,
  returnItem,
  addItem,
  removeItem,
} from "../domain/borrowRules";

// ผู้ยืมของแอปนี้
const USER_ID = "ก้อง";

// ---------- หา element ----------
const list = document.querySelector("#equipment-list");
const summary = document.querySelector("#summary");
const message = document.querySelector("#message");
const form = document.querySelector("#add-form");
const newNameInput = document.querySelector("#new-name");

if (!(list instanceof HTMLUListElement)) throw new Error('ไม่พบ <ul id="equipment-list">');
if (!(summary instanceof HTMLParagraphElement)) throw new Error('ไม่พบ <p id="summary">');
if (!(message instanceof HTMLParagraphElement)) throw new Error('ไม่พบ <p id="message">');
if (!(form instanceof HTMLFormElement)) throw new Error('ไม่พบ <form id="add-form">');
if (!(newNameInput instanceof HTMLInputElement)) throw new Error('ไม่พบ <input id="new-name">');

// ---------- state ----------
let items: Equipment[] = loadItems();

// ---------- แสดงข้อความ ----------
const showMessage = (text: string, kind: "error" | "info" = "error"): void => {
  message.textContent = text;
  message.dataset.kind = kind;
  message.hidden = text === "";
};

// ---------- CP5 render ----------
const render = (current: readonly Equipment[]): void => {
  const availableCount = listAvailable(current).length;
  summary.textContent = `มีอุปกรณ์ ${current.length} รายการ · ว่าง ${availableCount}`;

  list.replaceChildren();

  for (const item of current) {
    const li = document.createElement("li");

    const span = document.createElement("span");
    span.textContent =
      item.status === "available"
        ? `${item.name} · ว่าง`
        : `${item.name} · ${item.borrowedBy ?? ""}ยืม`;

    const actionButton = document.createElement("button");
    actionButton.type = "button";
    actionButton.dataset.id = String(item.id);
    if (item.status === "available") {
      actionButton.textContent = "ยืม";
      actionButton.dataset.action = "borrow";
    } else {
      actionButton.textContent = "คืน";
      actionButton.dataset.action = "return";
    }

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.textContent = "ลบ";
    removeButton.dataset.action = "remove";
    removeButton.dataset.id = String(item.id);

    li.append(span, actionButton, removeButton);
    list.append(li);
  }
};

// ---------- CP6 event ----------
form.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    items = addItem(items, newNameInput.value);
    saveItems(items);
    render(items);
    newNameInput.value = "";
    showMessage("");
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

list.addEventListener("click", (event) => {
  const button = event.target;
  if (!(button instanceof HTMLButtonElement)) {
    return;
  }

  const id = Number(button.dataset.id);
  const action = button.dataset.action;

  try {
    if (action === "borrow") {
      items = borrowItem(items, id, USER_ID);
    } else if (action === "return") {
      items = returnItem(items, id);
    } else if (action === "remove") {
      items = removeItem(items, id);
    } else {
      return;
    }

    saveItems(items);
    render(items);
    showMessage("");
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

render(items);
showMessage(`ยืมในชื่อ ${USER_ID}`, "info");