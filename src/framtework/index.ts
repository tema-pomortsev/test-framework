let activeEffect: (() => void) | null = null;

export function effect(fn: () => void) {
    const wrapped = () => {
        activeEffect = wrapped;
        fn();
        activeEffect = null;
    };
    wrapped();
}

export function signal<T>(value: T) {
    const subs = new Set<() => void>();
    return {
        get() {
            if (activeEffect) subs.add(activeEffect);
            return value;
        },
        set(v: T) {
            value = v;
            subs.forEach(s => s());
        }
    };
}

export function State() {
    return (target: any, key: string) => {
        (target.__stateKeys ??= []).push(key);
    };
}

function bindText(instance: any, prop: string) {
    const node = document.createTextNode('');
    effect(() => node.nodeValue = String(instance[prop]));
    return node;
}

export function Component(opts: any): ClassDecorator {
    return function (target: any): void {
        target.__component = opts;
    };
}


export function mountComponent(Class: any, container: HTMLElement) {
    const instance = new Class();
    const { template, style } = Class.__component;
    
    (Class.prototype.__stateKeys ?? []).forEach((key: any) => {
        const s = signal(instance[key]);
        Object.defineProperty(instance, key, {
            get: () => s.get(),
            set: v => s.set(v)
        });
    });
    
    const root = document.createElement('div');
    root.innerHTML = template;
    const el = root.firstElementChild!;
    
    const walk = (node: Node) => {
        if (node.nodeType === 3) {
            node.nodeValue?.replace(/{{\s*(\w+)\s*}}/, (_, prop) => {
                node.parentNode!.replaceChild(bindText(instance, prop), node);
                return '';
            });
        } else if (node.nodeType === 1) {
            node.childNodes.forEach(walk);
        }
    };
    walk(el);
    
    el.querySelectorAll('*').forEach((node: any) => {
        [...node.attributes].forEach(attr => {
            if (attr.name.startsWith('@')) {
                const event = attr.name.slice(1);
                const fn = instance[attr.value].bind(instance);
                node.addEventListener(event, fn);
                node.removeAttribute(attr.name);
            }
        });
    });
    
    if (style) {
        const s = document.createElement('style');
        s.textContent = style;
        document.head.appendChild(s);
    }
    
    container.appendChild(el);
    return instance;
}
