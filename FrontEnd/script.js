     // 1. دالة موحدة لإرسال الطلبات
        async function handleFormSubmit({ formId, containerId, messageId, apiPath, method = 'GET', getBody, onSuccess }) {
            const form = document.getElementById(formId);
            const container = document.getElementById(containerId);
            const message = document.getElementById(messageId);

            form.addEventListener("submit", async (e) => {
                e.preventDefault();
                
                // تصفير الواجهة (منطق مشترك)
                container.classList.remove("show", "error");
                message.innerHTML = "Processing...";
                container.classList.add("show");

                try {
                    const options = { method };
                    if (getBody) {
                        options.headers = { "Content-Type": "application/json" };
                        options.body = JSON.stringify(getBody());
                    }

                    const response = await fetch(apiPath(), options);
                    const data = await response.json();
                    
                    if (response.ok) {
                        onSuccess(data, message);
                    } else {
                        throw new Error(data.error || "Operation failed");
                    }
                } catch (error) {
                    container.classList.add("error");
                    message.textContent = error.message;
                }
            });
        }

        
        // إنشاء رابط
        handleFormSubmit({
            formId: 'shortLForm',
            containerId: 'resultContainer',
            messageId: 'shortURL',
            apiPath: () => '/api/shortL',
            method: 'POST',
            getBody: () => ({ url: document.getElementById('urlInput').value }),
            onSuccess: (data, msg) => {
                msg.innerHTML = `Success! Your link: <a href="${data.url}" target="_blank">${data.url}</a>`;
            }
        });

        // تحديث رابط
        handleFormSubmit({
            formId: 'updateForm',
            containerId: 'updateResultContainer',
            messageId: 'updateShortURL',
            apiPath: () => `/api/${document.getElementById('updateShortCode').value}`,
            method: 'PUT',
            getBody: () => ({ newUrl: document.getElementById('updateUrl').value }),
            onSuccess: (data, msg) => {
                msg.innerHTML = `Success! Updated link: <a href="${data.url}" target="_blank">${data.url}</a>`;
            }
        });

        // حذف رابط
        handleFormSubmit({
            formId: 'deleteForm',
            containerId: 'deleteResultContainer',
            messageId: 'deleteMessage',
            apiPath: () => `/api/${document.getElementById('deleteShortCode').value}`,
            method: 'DELETE',
            onSuccess: (data, msg) => {
                msg.innerHTML = `Success! URL has been deleted.`;
            }
        });

        // إحصائيات الرابط
        handleFormSubmit({
            formId: 'statsForm',
            containerId: 'statsResultContainer',
            messageId: 'statsMessage',
            apiPath: () => `/api/stats/${document.getElementById('statsShortCode').value}`,
            onSuccess: (data, msg) => {
                msg.innerHTML = `
                    <strong>Original URL:</strong> <a href="${data.url}" target="_blank">${data.url}</a><br>
                    <strong>Clicks:</strong> ${data.clickCount}<br>
                    <strong>Created:</strong> ${new Date(data.createdAt).toLocaleString()}
                `;
            }
        });