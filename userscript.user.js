// ==UserScript==
// @name         Harmony RAG Simulator Helper (Three Buttons, Fixed Input)
// @namespace    http://tampermonkey.net/
// @version      6
// @description  Auto-fill evaluation form with Yes/No/N-A buttons, including Static RQ wrong
// @author       Pavan Kumar Sattaru
// @match        https://gamma.console.harmony.a2z.com/bc-rag-simulator/*
// @match        https://beta.console.harmony.a2z.com/bc-rag-simulator/*
// @grant        none
// ==/UserScript==

(function () {
    "use strict";

    let buttonIndex = 0;

    function createButton(label, onClick, topOffset) {
        const btn = document.createElement("button");
        btn.innerText = label;
        btn.style.position = "fixed";
        btn.style.top = topOffset + "px";
        btn.style.right = "10px";
        btn.style.zIndex = 9999;
        btn.style.padding = "6px 10px";
        btn.style.backgroundColor = "#6c757d";
        btn.style.color = "white";
        btn.style.border = "none";
        btn.style.borderRadius = "6px";
        btn.style.cursor = "pointer";
        btn.style.width = "200px";
        btn.style.fontSize = "14px";
        btn.style.fontFamily = "inherit";
        document.body.appendChild(btn);
        btn.onclick = onClick;
    }

    function clickRadio(labelText, value) {
        const labels = Array.from(document.querySelectorAll("label"));
        const targetLabel = labels.find(l => l.textContent.includes(labelText));
        if (targetLabel) {
            const container = targetLabel.closest("div");
            if (container) {
                const input = container.querySelector(`input[type='radio'][value='${value}']`);
                if (input) {
                    input.click();
                    input.dispatchEvent(new Event("change", { bubbles: true }));
                }
            }
        }
    }

    function fillTextareas(text) {
        const textareas = document.querySelectorAll("textarea");
        const nativeSetter = Object.getOwnPropertyDescriptor(
            window.HTMLTextAreaElement.prototype,
            "value"
        ).set;

        textareas.forEach(t => {
            nativeSetter.call(t, text);
            t.dispatchEvent(new Event("input", { bubbles: true }));
            t.dispatchEvent(new Event("change", { bubbles: true }));
        });
    }

    function fillTextAreaByLabel(labelText, text) {
        const labels = Array.from(document.querySelectorAll("label"));
        const targetLabel = labels.find(l => l.textContent.includes(labelText));
        if (targetLabel) {
            const container = targetLabel.closest("div");
            if (container) {
                const textarea = container.querySelector("textarea");
                if (textarea) {
                    const nativeSetter = Object.getOwnPropertyDescriptor(
                        window.HTMLTextAreaElement.prototype,
                        "value"
                    ).set;
                    nativeSetter.call(textarea, text);
                    textarea.dispatchEvent(new Event("input", { bubbles: true }));
                    textarea.dispatchEvent(new Event("change", { bubbles: true }));
                }
            }
        }
    }

    // === Button 1: All Yes ===
    createButton("Accurate Using KB", () => {
        document.querySelectorAll("input[type='radio'][value='Yes']").forEach(r => r.click());
        fillTextareas("Response is accurate");
    }, 10);

    // === Button 2: All Yes except Tonality + Retrieval = N/A ===
    createButton("Accurate Static", () => {
        document.querySelectorAll("input[type='radio'][value='Yes']").forEach(r => r.click());
        clickRadio("Tonality Accurate?", "N/A");
        clickRadio("Retrieval Relevant?", "N/A");
        fillTextareas("Response is accurate");
    }, 60);

    // === Button 3: Static RQ wrong ===
    createButton("Static RQ wrong", () => {
        clickRadio("Intent Accurate?", "Yes");
        clickRadio("Workflow Accurate?", "Yes");
        clickRadio("Response content Accurate?", "Yes");
        clickRadio("Bypass Ground Truth", "Yes");

        clickRadio("Tonality Accurate?", "N/A");
        clickRadio("Retrieval Relevant?", "N/A");
        clickRadio("Reformulated query Accurate?", "No");

        fillTextAreaByLabel("Reviewer Comments:", "Response is accurate , but reformulated query is incorrect");
        fillTextAreaByLabel("Exception Justification:", "Response is accurate");
    }, 110);

})();