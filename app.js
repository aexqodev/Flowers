const products=[["Букет №1","Состав и стоимость уточняются при заказе","По запросу","💐"],["Букет №2","Свежие цветы, авторская сборка","По запросу","🌸"],["Букет №3","Нежная композиция для особого дня","По запросу","🌷"],["Букет №4","Собран флористом вручную","По запросу","🌹"],["Букет №5","Яркий сезонный букет","По запросу","🌺"],["Букет №6","Композиция с акцентами","По запросу","💐"],["Букет №7","Авторский букет","По запросу","🌼"],["Букет №8","Цветы для тёплых слов","По запросу","🌻"],["Букет","Принимаем заказы, есть доставка","2 800 ₽","🌷"],["Яркая композиция на это лето","Сезонная композиция","1 500 ₽","🌺"],["Летняя композиция","Нежные сезонные цветы","1 450 ₽","🌼"]];
let cart=[];const productsEl=document.querySelector("#products");
products.forEach((p,i)=>{const card=document.createElement("article");card.className="product";card.innerHTML=`<div class="product-art">${p[3]}</div><div class="product-info"><h3>${p[0]}</h3><p>${p[1]}</p><div class="product-bottom"><b>${p[2]}</b><button class="add" data-index="${i}">＋ В корзину</button></div></div>`;productsEl.append(card)});
function renderCart(){document.querySelector("#cartCount").textContent=cart.length;const el=document.querySelector("#cartItems");el.innerHTML=cart.length?cart.map((x,i)=>`<p>${x[0]} <button data-remove="${i}">×</button></p>`).join(""):"Корзина пока пуста.";document.querySelector("#cartTotal").textContent=cart.length?`Товаров: ${cart.length}`:""}
productsEl.addEventListener("click",e=>{const b=e.target.closest("[data-index]");if(!b)return;cart.push(products[+b.dataset.index]);renderCart();b.textContent="Добавлено ✓";setTimeout(()=>b.textContent="＋ В корзину",900)});
document.querySelector("#cartItems").addEventListener("click",e=>{const b=e.target.closest("[data-remove]");if(b){cart.splice(+b.dataset.remove,1);renderCart()}});
const drawer=document.querySelector("#drawer"),backdrop=document.querySelector("#backdrop");function openCart(){drawer.classList.add("open");backdrop.classList.add("show")}function closeCart(){drawer.classList.remove("open");backdrop.classList.remove("show")}
document.querySelector("#cartOpen").onclick=openCart;document.querySelector("#cartClose").onclick=closeCart;backdrop.onclick=closeCart;
document.querySelector("#checkout").onclick=()=>alert("Оформление и онлайн-оплата будут подключены следующим этапом.");
document.querySelectorAll(".chips button").forEach(b=>b.onclick=()=>{document.querySelectorAll(".chips button").forEach(x=>x.classList.remove("active"));b.classList.add("active");document.querySelector("#popular").scrollIntoView()});

// Email order delivery via Google Apps Script.
// After deployment, paste the Web App URL below. Do not put Gmail passwords here.
const GOOGLE_APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwazcg9mnRzqKM21euQeNQVaFNu1uDiW0Tk5Hn2BJK2_YT_YnInvvMmrjNPO5ry_CuiMw/exec";
const ORDER_RECIPIENT = "receaeo@gmail.com";

const deliveryForm = document.querySelector("#deliveryForm");
const deliverySummary = document.querySelector("#deliveryCartSummary");
const submitOrderButton = deliveryForm?.querySelector('button[type="submit"]');

function updateDeliverySummary(){
  if(!deliverySummary) return;
  deliverySummary.textContent = cart.length
    ? "В заявке: " + cart.map(item => item[0]).join(", ") + ". Количество позиций: " + cart.length + "."
    : "В корзине пока нет товаров. Можно оставить заявку и без выбранного букета.";
}

if(deliveryForm){
  deliveryForm.addEventListener("submit", async event => {
    event.preventDefault();

    if (GOOGLE_APPS_SCRIPT_URL.startsWith("PASTE_")) {
      alert("Отправка ещё не настроена: сначала разверните Google Apps Script и вставьте URL веб-приложения в app.js. Инструкция есть в README.");
      return;
    }

    const formData = new FormData(deliveryForm);
    // Honeypot: silently ignore automated submissions.
    if (String(formData.get("website") || "").trim()) return;

    const data = Object.fromEntries(formData.entries());
    const request = {
      createdAt: new Date().toISOString(),
      customer: String(data.customerName || "").trim(),
      phone: String(data.phone || "").trim(),
      deliveryAddress: String(data.address || "").trim(),
      deliveryDate: data.deliveryDate,
      deliveryTime: data.deliveryTime,
      comment: String(data.comment || "").trim(),
      items: cart.map(item => ({name:item[0], description:item[1], displayedPrice:item[2]})),
      recipient: ORDER_RECIPIENT
    };

    const preview =
      "ЗАЯВКА В МАГАЗИН «КЛУМБА»\n" +
      "Имя: " + request.customer + "\n" +
      "Телефон: " + request.phone + "\n" +
      "Адрес: " + request.deliveryAddress + "\n" +
      "Дата: " + request.deliveryDate + "\n" +
      "Время: " + request.deliveryTime + "\n" +
      "Товары: " + (request.items.length ? request.items.map(x=>x.name + " (" + x.displayedPrice + ")").join(", ") : "не выбраны") + "\n" +
      "Комментарий: " + (request.comment || "—");

    submitOrderButton.disabled = true;
    const oldButtonText = submitOrderButton.textContent;
    submitOrderButton.textContent = "Отправляем…";

    try {
      // text/plain is a CORS-simple request; no-cors avoids a preflight.
      // Apps Script processes the POST, but the browser cannot read its response.
      await fetch(GOOGLE_APPS_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: {"Content-Type": "text/plain;charset=utf-8"},
        body: JSON.stringify(request)
      });

      document.querySelector("#requestPreview").textContent = preview;
      document.querySelector("#requestResult").hidden = false;
      document.querySelector("#copyStatus").textContent = "";
      document.querySelector("#requestResult").scrollIntoView({behavior:"smooth",block:"nearest"});
      deliveryForm.reset();
      cart = [];
      renderCart();
      updateDeliverySummary();
      document.querySelector("#requestResult h3").textContent = "Заявка передана на отправку";
      document.querySelector("#requestResult p").textContent =
        "Запрос отправлен сервису Google. Из-за ограничений браузера сайт не может проверить доставку письма. Если письмо не пришло, проверьте настройки Apps Script и папку «Спам».";
    } catch (error) {
      alert("Не удалось отправить заявку. Проверьте подключение к интернету и попробуйте ещё раз.");
    } finally {
      submitOrderButton.disabled = false;
      submitOrderButton.textContent = oldButtonText;
    }
  });

  document.querySelector("#copyRequest").addEventListener("click", async () => {
    const text = document.querySelector("#requestPreview").textContent;
    try {
      await navigator.clipboard.writeText(text);
      document.querySelector("#copyStatus").textContent = "Скопировано";
    } catch(e) {
      document.querySelector("#copyStatus").textContent = "Выделите текст заявки и скопируйте вручную";
    }
  });
  updateDeliverySummary();
}
