interface FAQ {
    id: number;
    question: string;
    answer: string;
}
 
const CONTACT_PHONE = "55 22065525";
 
const faqs: FAQ[] = [
    {
        id: 1,
        question: "¿Cuál es el horario de Las Delicias de la Birria?",
        answer: "De viernes a domingo 9:00 AM - 5:00 PM."
    },
    {
        id: 2,
        question: "¿Realizan pedidos para llevar?",
        answer: `Sí. Puedes hacer tu pedido directamente en el restaurante o por teléfono y WhatsApp al ${CONTACT_PHONE}.`
    },
    {
        id: 3,
        question: "¿Hacen entregas a domicilio?",
        answer: "Sí, en algunas zonas. Escribe tu código postal en la sección «¿Llegamos a tu casa?» para saber si tenemos entrega en tu colonia, el costo del envío y el tiempo estimado."
    },
    {
        id: 4,
        question: "¿Tienen opciones además de birria?",
        answer: "Sí. Además de birria tenemos tacos, quesabirria, consomé y otros platillos y complementos de comida mexicana."
    },
    {
        id: 5,
        question: "¿Aceptan reservaciones?",
        answer: `No. De momento no contamos con reservaciones.`
    }
];
 
const faqContainer = document.querySelector<HTMLDivElement>("#faq-container");
 
function setFAQState(
    button: HTMLButtonElement,
    answer: HTMLElement,
    open: boolean
): void {
    button.setAttribute("aria-expanded", String(open));
    answer.hidden = !open;
 
    const icon = button.querySelector<HTMLSpanElement>(".faq-icon");
 
    if (icon) {
        icon.textContent = open ? "−" : "+";
    }
}
 
function closeAllFAQs(container: HTMLElement): void {
    const buttons = container.querySelectorAll<HTMLButtonElement>(".faq-question");
 
    buttons.forEach((button) => {
        const answer = document.getElementById(
            button.getAttribute("aria-controls") ?? ""
        );
 
        if (answer) {
            setFAQState(button, answer, false);
        }
    });
}
 
function toggleFAQ(
    container: HTMLElement,
    button: HTMLButtonElement,
    answer: HTMLElement
): void {
    const isOpen = button.getAttribute("aria-expanded") === "true";
 
    closeAllFAQs(container);
 
    if (!isOpen) {
        setFAQState(button, answer, true);
    }
}
 
function createFAQItem(faq: FAQ, container: HTMLElement): HTMLDivElement {
    const item = document.createElement("div");
    item.classList.add("faq-item");
 
    const button = document.createElement("button");
    button.type = "button";
    button.className = "faq-question";
    button.id = `faq-question-${faq.id}`;
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", `faq-answer-${faq.id}`);
 
    const questionText = document.createElement("span");
    questionText.textContent = faq.question;
 
    const icon = document.createElement("span");
    icon.className = "faq-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "+";
 
    button.append(questionText, icon);
 
    const answer = document.createElement("div");
    answer.id = `faq-answer-${faq.id}`;
    answer.className = "faq-answer";
    answer.hidden = true;
    answer.setAttribute("role", "region");
    answer.setAttribute("aria-labelledby", button.id);
 
    const paragraph = document.createElement("p");
    paragraph.textContent = faq.answer;
    answer.appendChild(paragraph);
 
    button.addEventListener("click", () => toggleFAQ(container, button, answer));
 
    item.append(button, answer);
 
    return item;
}
 
function renderFAQs(items: FAQ[]): void {
    if (!faqContainer) {
        console.error("No se encontró el contenedor de preguntas frecuentes.");
        return;
    }
 
    const fragment = document.createDocumentFragment();
 
    items.forEach((faq) => {
        fragment.appendChild(createFAQItem(faq, faqContainer));
    });
 
    faqContainer.appendChild(fragment);
}
 
renderFAQs(faqs);

