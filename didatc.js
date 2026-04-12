function createElement(type, props, ...children) {
  return {
    type,
    props: {
      ...props,
      children: children.map((child) =>
        typeof child === "object" ? child : createTextElement(child),
      ),
    },
  };
}

function createTextElement(text) {
  return {
    type: "TEXT_ELEMENT",
    props: {
      nodeValue: text,
      children: [],
    },
  };
}

// Missao 1
/*
function render(element, container) {
  // criando o nó do DOM
  const dom =
    element.type === "TEXT_ELEMENT"
      ? document.createTextNode("")
      : document.createElement(element.type);

  // atribuindo as propriedades (exceto children)
  const isProperty = (key) => key !== "children";
  Object.keys(element.props)
    .filter(isProperty)
    .forEach((name) => {
      dom[name] = element.props[name];
    });

  // renderizando os filhos
  element.props.children.forEach((child) => render(child, dom));

  container.appendChild(dom);
}
*/

let nextUnitOfWork = null;
let wipRoot = null;

function workLoop(deadline) {
  let shouldYield = false;
  while (nextUnitOfWork && !shouldYield) {
    nextUnitOfWork = performUnitOfWork(nextUnitOfWork);
    shouldYield = deadline.timeRemaining() < 1;
  }

  if (!nextUnitOfWork && wipRoot) {
    commitRoot();
  }

  requestIdleCallback(workLoop);
}
requestIdleCallback(workLoop);

function createDom(fiber) {
  const dom =
    fiber.type === "TEXT_ELEMENT"
      ? document.createTextNode("")
      : document.createElement(fiber.type);
  return dom;
}

//Missao 2 - tive que mexer no render para evitar erro
function render(element, container) {
  // criando o work in progress root
  wipRoot = {
    dom: container,
    props: {
      children: [element],
    },
  };
  nextUnitOfWork = wipRoot;
}

function updateHostComponent(fiber) {
  if (!fiber.dom) {
    fiber.dom = createDom(fiber);
  }
  reconcileChildren(fiber, fiber.props.children);
}

function reconcileChildren(wipFiber, elements) {
  let index = 0;
  let prevSibling = null;

  while (index < elements.length) {
    const element = elements[index];

    const newFiber = {
      type: element.type,
      props: element.props,
      parent: wipFiber,
      dom: null,
    };

    if (index === 0) {
      wipFiber.child = newFiber;
    } else {
      prevSibling.sibling = newFiber;
    }

    prevSibling = newFiber;
    index++;
  }
}

// Missao 2
function performUnitOfWork(fiber) {
  const isFunctionComponent = fiber.type instanceof Function;
  if (isFunctionComponent) {
  } else {
    updateHostComponent(fiber);
  }

  // tenta ir para o filho
  if (fiber.child) {
    return fiber.child;
  }

  // se nao tiver filho tenta o irmao
  // se nao tiver irmao vai pro pai, depois o tio...
  let nextFiber = fiber;
  while (nextFiber) {
    if (nextFiber.sibling) {
      return nextFiber.sibling;
    }
    nextFiber = nextFiber.parent;
  }

  // se chegar aqui, devolve undefined para indicar que terminou a travessia
  return undefined;
}

const Didact = { createElement, render };
export default Didact;

/* teste da missao 1 comentado para evitar erro
const element = Didact.createElement(
  "div",
  { style: "background: salmon; padding: 20px; border-radius: 8px;" },
  Didact.createElement("h1", null, "Mission 1: Success! 🎉"),
  Didact.createElement(
    "p",
    null,
    "If you can see this, your DOM creation is working.",
  ),
);

const container = document.getElementById("root");
Didact.render(element, container);
*/

console.log("--- Starting Fiber Traversal Test ---");

const fiberC = { type: "C", props: {} };
const fiberB = { type: "B", props: {}, child: fiberC };
const fiberD = { type: "D", props: {} };
const fiberA = { type: "A", props: {}, child: fiberB };

fiberC.parent = fiberB;
fiberB.parent = fiberA;
fiberD.parent = fiberA;
fiberB.sibling = fiberD;

const originalUpdateHost = updateHostComponent;
updateHostComponent = (f) => console.log("Visiting node:", f.type);

let nextUnit = fiberA;
while (nextUnit) {
  nextUnit = performUnitOfWork(nextUnit);
}

console.log("--- Traversal Finished ---");
updateHostComponent = originalUpdateHost;
