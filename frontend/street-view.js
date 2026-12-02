function streetTextElement(tag, text, className) {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    if (className) element.className = className;
    return element;
}

function streetSearchResult(result) {
    const item = document.createElement('li');
    item.append(
        streetTextElement('div', result.name, 'result-name'),
        streetTextElement('div', result.summary, 'result-summary')
    );
    return item;
}

function streetTypeLine(type) {
    const line = document.createElement('p');
    line.append(streetTextElement('strong', 'Type:'), ` ${type}`);
    return line;
}

function streetLoadingPopup(street) {
    const popup = streetTextElement('div', undefined, 'street-popup');
    const body = document.createElement('div');
    body.style.cssText = 'text-align: center; padding: 20px;';
    const spinner = streetTextElement('div', undefined, 'spinner');
    spinner.style.cssText = 'width: 30px; height: 30px; margin: 0 auto 10px auto;';
    body.append(spinner, streetTextElement('p', 'Loading street information...'));
    popup.append(streetTextElement('h4', `🛣️ ${street.name}`), body);
    return popup;
}

function streetDetailsPopup(street, info, closePopup) {
    const name = street.name || 'Unknown Street';
    const popup = streetTextElement('div', undefined, 'street-popup');
    const streetType = String(street.type || 'road');
    popup.append(streetTextElement('h4', `🛣️ ${name}`), streetTypeLine(streetType[0].toUpperCase() + streetType.slice(1)));

    if (info) {
        const origin = document.createElement('div');
        origin.style.cssText = 'background: #f8f9fa; padding: 12px; border-radius: 6px; margin: 10px 0; border-left: 4px solid #667eea;';
        const heading = streetTextElement('h5', `📖 Why is it called "${name}"?`);
        heading.style.cssText = 'margin: 0 0 8px 0; color: #2c3e50;';
        const explanation = streetTextElement('p', info.origin);
        explanation.style.cssText = 'margin: 0; line-height: 1.4; color: #555; font-size: 13px;';
        origin.append(heading, explanation);
        popup.append(origin);

        if (info.summary) {
            const summary = document.createElement('div');
            summary.style.cssText = 'background: #e3f2fd; padding: 10px; border-radius: 6px; margin: 10px 0;';
            const text = streetTextElement('span', info.summary);
            text.style.cssText = 'font-size: 13px; color: #555;';
            summary.append(streetTextElement('strong', '💡 Quick Facts:'), document.createElement('br'), text);
            popup.append(summary);
        }
        if (Array.isArray(info.facts) && info.facts.length) {
            const timeline = document.createElement('div');
            timeline.style.cssText = 'max-height: 150px; overflow-y: auto; margin-top: 5px;';
            for (const fact of info.facts) {
                const entry = document.createElement('div');
                entry.style.cssText = 'background: #fff3cd; padding: 8px; border-radius: 4px; margin: 5px 0; border-left: 3px solid #ffc107;';
                entry.append(streetTextElement('strong', `${fact.year}:`), ' ', streetTextElement('span', fact.fact));
                timeline.append(entry);
            }
            popup.append(streetTextElement('strong', '📅 Historical Timeline:'), timeline);
        }
    } else {
        const error = streetTextElement('p', '⚠️ Unable to find detailed information about this street name at the moment.');
        error.style.cssText = 'background: #f8d7da; padding: 12px; border-radius: 6px; margin: 10px 0; border-left: 4px solid #dc3545; color: #721c24;';
        popup.append(error);
    }

    const actions = document.createElement('div');
    actions.style.cssText = 'margin-top: 12px; text-align: center;';
    const close = streetTextElement('button', '✖️ Close');
    close.type = 'button';
    close.style.cssText = 'background: #6c757d; color: white; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer;';
    close.addEventListener('click', closePopup);
    actions.append(close);
    popup.append(actions);
    return popup;
}
