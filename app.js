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

// Delivery request form: currently builds a local preview only; no external submission yet.
const deliveryForm = document.querySelector("#deliveryForm");
const deliverySummary = document.querySelector("#deliveryCartSummary");
function updateDeliverySummary(){
  if(!deliverySummary) return;
  deliverySummary.textContent = cart.length
    ? "В заявке: " + cart.map(item => item[0]).join(", ") + ". Количество позиций: " + cart.length + "."
    : "В корзине пока нет товаров. Можно оставить заявку и без выбранного букета.";
}
if(deliveryForm){
  deliveryForm.addEventListener("submit", event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(deliveryForm).entries());
    const request = {
      createdAt: new Date().toISOString(),
      customer: data.customerName.trim(),
      phone: data.phone.trim(),
      deliveryAddress: data.address.trim(),
      deliveryDate: data.deliveryDate,
      deliveryTime: data.deliveryTime,
      comment: data.comment.trim(),
      items: cart.map(item => ({name:item[0], description:item[1], displayedPrice:item[2]})),
      status: "draft_not_sent"
    };
    document.querySelector("#requestPreview").textContent =
      "ЗАЯВКА В МАГАЗИН «КЛУМБА»\\n" +
      "Имя: " + request.customer + "\\n" +
      "Телефон: " + request.phone + "\\n" +
      "Адрес: " + request.deliveryAddress + "\\n" +
      "Дата: " + request.deliveryDate + "\\n" +
      "Время: " + request.deliveryTime + "\\n" +
      "Товары: " + (request.items.length ? request.items.map(x=>x.name).join(", ") : "не выбраны") + "\\n" +
      "Комментарий: " + (request.comment || "—") + "\\n\\n" +
      "Статус: сформирована локально, ещё не отправлена.";
    document.querySelector("#requestResult").hidden = false;
    document.querySelector("#copyStatus").textContent = "";
    document.querySelector("#requestResult").scrollIntoView({behavior:"smooth",block:"nearest"});
    // Save only in this browser session as a draft for testing the form.
    try { sessionStorage.setItem("klumba_last_request_draft", JSON.stringify(request)); } catch(e) {}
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
