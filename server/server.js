
const express = require("express");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({
  path: path.join(__dirname, "..", ".env")
});

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "100kb" }));

app.use(express.static(path.join(__dirname, "..")));

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

app.post("/api/order", async (req, res) => {
  console.log("ПОЛУЧЕН ЗАПРОС НА ЗАКАЗ");
  console.log("Данные заказа:", req.body);

  try {
    const {
      customerName,
      phone,
      orderType,
      address,
      entrance,
      floor,
      apartment,
      intercom,
      comment,
      paymentType,
      pickupPoint,
      items,
      total
    } = req.body;

    if (!customerName || !phone || !orderType || !paymentType) {
      return res.status(400).json({
        success: false,
        message: "Заполнены не все обязательные поля."
      });
    }

    if (!["delivery", "pickup"].includes(orderType)) {
      return res.status(400).json({
        success: false,
        message: "Неверный способ получения."
      });
    }

    if (orderType === "delivery" && !address) {
      return res.status(400).json({
        success: false,
        message: "Укажите адрес доставки."
      });
    }

    if (orderType === "pickup" && !pickupPoint) {
      return res.status(400).json({
        success: false,
        message: "Выберите точку самовывоза."
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Корзина пуста."
      });
    }

    const orderItems = items.map(item => {
      const name = escapeHtml(item.name);
      const quantity = Number(item.quantity);
      const price = Number(item.price);

      if (
        !name ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        !Number.isFinite(price) ||
        price < 0
      ) {
        throw new Error("Некорректный состав заказа.");
      }

      return `• ${name} × ${quantity} — ${
        (price * quantity).toLocaleString("ru-RU")
      } ₽`;
    });

    const deliveryDetails = orderType === "delivery"
      ? [
          `Адрес: ${escapeHtml(address)}`,
          entrance ? `Подъезд: ${escapeHtml(entrance)}` : null,
          floor ? `Этаж: ${escapeHtml(floor)}` : null,
          apartment ? `Квартира: ${escapeHtml(apartment)}` : null,
          intercom ? `Домофон: ${escapeHtml(intercom)}` : null
        ].filter(Boolean).join("\n")
      : `Точка самовывоза: ${escapeHtml(pickupPoint)}`;

    const message = [
      "🍣 <b>НОВЫЙ ЗАКАЗ — ИМПЕРАТОР РОЛЛ</b>",
      "",
      `👤 Клиент: ${escapeHtml(customerName)}`,
      `📞 Телефон: ${escapeHtml(phone)}`,
      `🚚 Получение: ${
        orderType === "delivery" ? "Доставка" : "Самовывоз"
      }`,
      "",
      deliveryDetails,
      "",
      "🛒 <b>Состав заказа:</b>",
      ...orderItems,
      "",
      `💳 Оплата: ${escapeHtml(paymentType)}`,
      `💰 <b>Итого: ${
        Number(total).toLocaleString("ru-RU")
      } ₽</b>`,
      comment ? `\nКомментарий: ${escapeHtml(comment)}` : ""
    ].join("\n");

    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!token || !chatId) {
      console.error("Не настроены TELEGRAM_BOT_TOKEN или TELEGRAM_CHAT_ID");

      return res.status(500).json({
        success: false,
        message: "Сервер пока не настроен."
      });
    }

    const telegramResponse = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
          parse_mode: "HTML"
        })
      }
    );

    const telegramResult = await telegramResponse.json();

    if (!telegramResponse.ok || !telegramResult.ok) {
      console.error("ОШИБКА TELEGRAM:");
      console.error("HTTP статус:", telegramResponse.status);
      console.error(
        "Ответ Telegram:",
        JSON.stringify(telegramResult, null, 2)
      );

      return res.status(502).json({
        success: false,
        message: "Telegram: " +
          (telegramResult.description || "Неизвестная ошибка")
      });
    }

    console.log("ЗАКАЗ УСПЕШНО ОТПРАВЛЕН В TELEGRAM");

    return res.json({
      success: true
    });

  } catch (error) {
    console.error("Ошибка оформления заказа:", error);

    return res.status(500).json({
      success: false,
      message: "Не удалось оформить заказ."
    });
  }
});

app.listen(PORT, () => {
  console.log(`Сервер запущен: http://localhost:${PORT}`);
});