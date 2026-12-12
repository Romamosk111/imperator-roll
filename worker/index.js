
function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";

    const allowedOrigins = [
      "http://localhost:3000",
      env.ALLOWED_ORIGIN
    ].filter(Boolean);

    const corsHeaders = {
      "Access-Control-Allow-Origin": allowedOrigins.includes(origin)
        ? origin
        : "null",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders
      });
    }

    if (request.method !== "POST") {
      return Response.json(
        { success: false, message: "Метод не поддерживается." },
        { status: 405, headers: corsHeaders }
      );
    }

    try {
      if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
        throw new Error("Не настроены секреты Telegram.");
      }

      const data = await request.json();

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
      } = data;

      if (!customerName || !phone || !orderType || !paymentType) {
        return Response.json(
          { success: false, message: "Заполнены не все обязательные поля." },
          { status: 400, headers: corsHeaders }
        );
      }

      if (!["delivery", "pickup"].includes(orderType)) {
        return Response.json(
          { success: false, message: "Неверный способ получения." },
          { status: 400, headers: corsHeaders }
        );
      }

      if (orderType === "delivery" && !address) {
        return Response.json(
          { success: false, message: "Укажите адрес доставки." },
          { status: 400, headers: corsHeaders }
        );
      }

      if (orderType === "pickup" && !pickupPoint) {
        return Response.json(
          { success: false, message: "Выберите точку самовывоза." },
          { status: 400, headers: corsHeaders }
        );
      }

      if (!Array.isArray(items) || items.length === 0) {
        return Response.json(
          { success: false, message: "Корзина пуста." },
          { status: 400, headers: corsHeaders }
        );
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

      const safeTotal = Number(total);

      if (!Number.isFinite(safeTotal) || safeTotal < 0) {
        throw new Error("Некорректная сумма заказа.");
      }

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
        `💰 <b>Итого: ${safeTotal.toLocaleString("ru-RU")} ₽</b>`,
        comment ? `\nКомментарий: ${escapeHtml(comment)}` : ""
      ].join("\n");

      const telegramResponse = await fetch(
        `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            chat_id: env.TELEGRAM_CHAT_ID,
            text: message,
            parse_mode: "HTML"
          })
        }
      );

      const telegramResult = await telegramResponse.json();

      if (!telegramResponse.ok || !telegramResult.ok) {
        console.error("Ошибка Telegram:", telegramResult.description);

        return Response.json(
          {
            success: false,
            message: "Не удалось отправить заказ в Telegram."
          },
          { status: 502, headers: corsHeaders }
        );
      }

      return Response.json(
        { success: true },
        { headers: corsHeaders }
      );

    } catch (error) {
      console.error("Ошибка оформления заказа:", error);

      return Response.json(
        {
          success: false,
          message: "Не удалось оформить заказ."
        },
        { status: 500, headers: corsHeaders }
      );
    }
  }
};