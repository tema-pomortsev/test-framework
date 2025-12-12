import { Component, State, mountComponent } from "./framtework";

@Component({
    template: `
        <div>
            <input @input="addInfo" value="" />
            <p>{{ info }}</p>
            <button @click="decrement">-</button>
            <button @click="increment">+</button>
            <p>{{ count }}</p>
        </div>
    `
})
class Counter {
    @State()
    count = 0;
    
    @State()
    info = '';
    
    increment() {
        this.count++;
    }
    decrement() {
        this.count--;
    }
    
    addInfo(e: any) {
        console.log(e)
        this.info = e.target.value;
    }
}

mountComponent(Counter, document.body);
