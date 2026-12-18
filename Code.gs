/**
 * Klumba order email endpoint.
 * Deploy as a Web App:
 * Execute as: Me
 * Who has access: Anyone
 *
 * Orders are sent to receaeo@gmail.com using the Google account that deploys this script.
 */
const ORDER_EMAIL = "receaeo@gmail.com";
const STORE_NAME = "Клумба";

function doPost(e) {
  try {
    const order = JSON.parse((e && e.postData && e.postData.contents) || "{}");

    // Basic server-side validation.
    if (!order.customer || !order.phone || !order.deliveryAddress ||
        !order.deliveryDate || !order.deliveryTime) {
      throw new Error("Missing required order fields");
    }

    // Ignore filled honeypot field if one is ever added to the payload.
    if (order.website) {
      return json_({ ok: true });
    }

    const items = Array.isArray(order.items) && order.items.length
      ? order.items.map(function(item, index) {
          return (index + 1) + ". " + (item.name || "Букет") +
            " — " + (item.displayedPrice || "цена уточняется") +
            (item.description ? "\n   " + item.description : "");
        }).join("\n")
      : "Букет не выбран — требуется уточнение";

    const created = order.createdAt ? new Date(order.createdAt) : new Date();
    const subject = "Новый заказ с сайта «" + STORE_NAME + "»";
    const body = [
      "Поступила новая заявка с сайта «" + STORE_NAME + "».",
      "",
      "Имя: " + order.customer,
      "Телефон: " + order.phone,
      "Адрес доставки: " + order.deliveryAddress,
      "Дата доставки: " + order.deliveryDate,
      "Время доставки: " + order.deliveryTime,
      "",
      "Букеты и товары:",
      items,
      "",
      "Комментарий: " + (order.comment || "—"),
      "",
      "Создано: " + created.toLocaleString("ru-RU", { timeZone: "Europe/Moscow" })
    ].join("\n");

    MailApp.sendEmail({
      to: ORDER_EMAIL,
      subject: subject,
      body: body,
      name: STORE_NAME,
      replyTo: ""
    });

    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: String(err) });
  }
}

function doGet() {
  return json_({ service: "Klumba order email endpoint", status: "ready" });
}

function json_(value) {
  return ContentService
    .createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
