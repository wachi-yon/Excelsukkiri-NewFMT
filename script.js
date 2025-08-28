// 基本的なJavaScript機能を実装
        let uploadedCSV = null;
        let csvHeaders = [];
        let userRequirements = '';
        let aiAnalysisResult = null;
        let useAI = false;

        // DOM要素
        const uploadArea = document.getElementById('uploadArea');
        const csvFileInput = document.getElementById('csvFile');
        const generateBtn = document.getElementById('generateBtn');
        const statusMessage = document.getElementById('statusMessage');
        const aiResponse = document.getElementById('aiResponse');
        const aiResponseContent = document.getElementById('aiResponseContent');
        const dataPreview = document.getElementById('dataPreview');
        const dataPreviewContent = document.getElementById('dataPreviewContent');
        const aiPrompt = document.getElementById('aiPrompt');
        const apiKeyInput = document.getElementById('apiKeyInput');
        const saveApiKey = document.getElementById('saveApiKey');
        const removeApiKey = document.getElementById('removeApiKey');
        const apiStatus = document.getElementById('apiStatus');
        const analyzeDataBtn = document.getElementById('analyzeDataBtn');
        const aiSuggestions = document.getElementById('aiSuggestions');
        const aiSuggestionsContent = document.getElementById('aiSuggestionsContent');
        const useAICheckbox = document.getElementById('useAICheckbox');
        const apiKeySection = document.getElementById('apiKeySection');

        // 初期化時にAPI設定を確認
        window.addEventListener('DOMContentLoaded', () => {
            updateApiStatus();
            updateAIMode();

            // APIキー入力欄のクリック時に確実にフォーカスする
            apiKeyInput.addEventListener('click', () => {
                apiKeyInput.focus();
            });
        });

        // AI使用チェックボックスの処理
        useAICheckbox.addEventListener('change', () => {
            useAI = useAICheckbox.checked;
            updateAIMode();
            updateAnalyzeButton();
            updateGenerateButton();
        });

        function updateAIMode() {
            const step2 = document.getElementById('step2');
            const step3 = document.getElementById('step3');
            const step4 = document.getElementById('step4');
            const step5 = document.querySelector('.workflow-step:last-child');
            
            if (useAI) {
                apiKeySection.style.display = 'block';
                analyzeDataBtn.style.display = 'block';
                document.getElementById('upload-section-title').textContent = '📝 データをアップロード！';
                aiPrompt.placeholder = '例：「サマリ」シートのみ別ブックに値で保存するようなマクロを追加して。';
                generateBtn.textContent = '🚀 ダウンロード！！zipを解凍してsetup.cmdを実行してね！';
                
                // ワークフロー表示を更新（AI使用時：1-5ステップ）
                step2.style.display = 'block';
                step3.style.display = 'block';
                step4.style.display = 'block';
                step2.textContent = '2. APIキーを設定';
                step3.textContent = '3. 追加マクロを指示';
                step4.textContent = '4. AIマクロ追加ボタン';
                step5.textContent = '5. ツールをダウンロード';
                step2.className = 'workflow-step';
                step3.className = 'workflow-step';
                step4.className = 'workflow-step';
            } else {
                apiKeySection.style.display = 'none';
                analyzeDataBtn.style.display = 'none';
                aiSuggestions.style.display = 'none';
                document.getElementById('upload-section-title').textContent = '📝 データをアップロード！';
                aiPrompt.placeholder = 'AIでマクロを追加したい場合は「AI機能を使用する」にチェックを入れてね！';
                generateBtn.textContent = '🚀 ダウンロード！！zipを解凍してsetup.cmdを実行してね！';
                
                // ワークフロー表示を更新（AI無効時：1,2ステップのみ）
                step2.style.display = 'none';
                step3.style.display = 'none';
                step4.style.display = 'none';
                step5.textContent = '2. ツールをダウンロード';
            }
        }

        // API設定管理
        saveApiKey.addEventListener('click', () => {
            const apiKey = apiKeyInput.value.trim();
            if (apiKey) {
                localStorage.setItem('openai_api_key', apiKey);
                apiKeyInput.value = '';
                updateApiStatus();
                showStatus('✅ APIキーを保存しました', 'success');
            } else {
                showStatus('⚠️ APIキーを入力してください', 'error');
            }
        });

        removeApiKey.addEventListener('click', () => {
            localStorage.removeItem('openai_api_key');
            updateApiStatus();
            showStatus('🗑️ APIキーを削除しました', 'info');
        });

        function updateApiStatus() {
            const hasApiKey = localStorage.getItem('openai_api_key');
            if (hasApiKey) {
                apiStatus.textContent = '✅ 設定済み';
                apiStatus.style.color = '#10b981';
            } else {
                apiStatus.textContent = '❌ 未設定';
                apiStatus.style.color = '#ef4444';
            }
            updateAnalyzeButton();
            updateGenerateButton();
        }

        // ドラッグ&ドロップ処理
        uploadArea.addEventListener('click', () => csvFileInput.click());
        
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            const files = e.dataTransfer.files;
            if (files.length > 0 && files[0].name.endsWith('.csv')) {
                handleFileUpload(files[0]);
            }
        });

        csvFileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                handleFileUpload(e.target.files[0]);
            }
        });

        // 日本語対応ファイルアップロード処理（文字化け防止）
        function handleFileUpload(file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                let csvContent = e.target.result;
                
                // UTF-8 BOM検出と除去（文字化け防止）
                if (csvContent.charCodeAt(0) === 0xFEFF) {
                    console.log('UTF-8 BOM detected and removed');
                    csvContent = csvContent.substring(1);
                }
                
                uploadedCSV = csvContent;
                const lines = uploadedCSV.split('\n');
                
                if (lines.length > 0) {
                    // ヘッダー解析（日本語対応）
                    csvHeaders = lines[0].split(',').map(h => {
                        let header = h.trim();
                        // 引用符除去
                        if (header.startsWith('"') && header.endsWith('"')) {
                            header = header.slice(1, -1);
                        }
                        return header;
                    });
                    
                    console.log('CSV Headers detected:', csvHeaders);
                }
                
                showDataPreview(lines && lines.length > 0 ? lines.slice(0, 6) : []);
                showStatus(`✅ ${file.name} をアップロードしました（日本語対応）`, 'success');
                updateAnalyzeButton();
                updateGenerateButton();
                uploadArea.innerHTML = `
                    <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-bottom: 10px;">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                        <polyline points="22 4 12 14.01 9 11.01"></polyline>
                    </svg>
                    <h3>${file.name}</h3>
                    <p>アップロード完了！（UTF-8対応）</p>
                `;
            };
            
            // エラーハンドリング
            reader.onerror = () => {
                showStatus('❌ ファイル読み込みエラーが発生しました', 'error');
                console.error('File read error:', reader.error);
            };
            
            // UTF-8エンコーディングで読み込み
            reader.readAsText(file, 'UTF-8');
        }

        // データプレビュー表示
        function showDataPreview(lines) {
            dataPreview.style.display = 'block';
            let previewHTML = '<table style="width: 100%; border-collapse: collapse;">';
            
            lines.forEach((line, index) => {
                const cells = line.split(',').map(cell => cell.trim());
                previewHTML += '<tr>';
                cells.forEach(cell => {
                    const style = index === 0 ? 'font-weight: bold; background: rgba(59, 130, 246, 0.1);' : '';
                    previewHTML += `<td style="border: 1px solid rgba(255, 255, 255, 0.2); padding: 5px; ${style}">${cell}</td>`;
                });
                previewHTML += '</tr>';
            });
            
            previewHTML += '</table>';
            dataPreviewContent.innerHTML = previewHTML;
        }

        // AIマクロ追加ボタンクリック処理
        analyzeDataBtn.addEventListener('click', async () => {
            if (!uploadedCSV) {
                showStatus('⚠️ CSVファイルをアップロードしてください', 'error');
                return;
            }

            if (!localStorage.getItem('openai_api_key')) {
                showStatus('⚠️ OpenAI APIキーを設定してください', 'error');
                return;
            }

            analyzeDataBtn.disabled = true;
            analyzeDataBtn.innerHTML = '<span class="loading"></span> AIマクロ追加中...';
            showStatus('🤖 AIマクロを追加しています...', 'info');

            try {
                // AIマクロ追加を実行
                aiAnalysisResult = await addAIMacro(uploadedCSV, userRequirements);
                showAISuggestions(aiAnalysisResult);
                
                // 要望入力フィールドのプレースホルダーを更新
                const suggestions = (aiAnalysisResult && aiAnalysisResult.recommendations && Array.isArray(aiAnalysisResult.recommendations)) ? 
                    aiAnalysisResult.recommendations.slice(0, 2).join('。') + '。' : 
                    'マクロ機能でデータ活用を効率化しましょう。';
                aiPrompt.placeholder = `例：「サマリ」シートのみ別ブックに値で保存するようなマクロを追加して！`;
                
                
                showStatus('✅ AIマクロ提案完了！要望を入力してください', 'success');
                analyzeDataBtn.innerHTML = '✅ 提案完了';
                updateGenerateButton();
                
            } catch (error) {
                console.error('Analysis error:', error);
                showStatus('❌ AIマクロ追加エラー: ' + error.message, 'error');
                analyzeDataBtn.innerHTML = '🤖 AIマクロ追加実行';
                analyzeDataBtn.disabled = false;
            }
        });

        // 要望入力時の処理
        aiPrompt.addEventListener('input', () => {
            userRequirements = aiPrompt.value.trim();
            updateAnalyzeButton();
            updateGenerateButton();
        });

        function updateAnalyzeButton() {
            const hasData = uploadedCSV !== null;
            const hasApiKey = localStorage.getItem('openai_api_key') !== null;
            const hasRequirements = userRequirements !== '';
            analyzeDataBtn.disabled = !useAI || !hasData || !hasApiKey || !hasRequirements;
        }

        function updateGenerateButton() {
            if (useAI) {
                const hasAnalysis = aiAnalysisResult !== null;
                const hasRequirements = userRequirements !== '';
                const hasApiKey = localStorage.getItem('openai_api_key') !== null;
                generateBtn.disabled = !hasAnalysis || !hasRequirements || !hasApiKey;
            } else {
                const hasData = uploadedCSV !== null;
                generateBtn.disabled = !hasData;
            }
        }

        // データ構造分析専用API関数
        async function addAIMacro(csvData, userRequirements) {
            const API_KEY = localStorage.getItem('openai_api_key');
            if (!API_KEY) {
                throw new Error('APIキーが設定されていません');
            }

            if (!userRequirements || userRequirements.trim() === '') {
                throw new Error('マクロの要望を入力してください');
            }

            try {
                const csvLines = csvData.split('\n').filter(line => line.trim());
                const headers = csvLines[0];
                
                const systemMessage = `ユーザーの要望に基づいてVBAマクロコードのみを生成してください。

CSVヘッダー: ${headers}
ユーザー要望: ${userRequirements}

重要な条件:
- もしユーザーから「ブックを開いた時に実行」や「ファイルを開いた時に実行」といった指示がある場合は、Sub Auto_Open()を使用してください
- その他の場合は通常のSubプロシージャを作成してください

VBAコードのみを出力してください。説明やコメントは不要です。Subプロシージャのコードブロックのみを生成してください。`;

                const response = await fetch('https://api.openai.com/v1/chat/completions', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${API_KEY}`
                    },
                    body: JSON.stringify({
                        model: 'gpt-5-mini-2025-08-07',
                        messages: [
                            { role: 'system', content: systemMessage },
                            { role: 'user', content: userRequirements }
                        ],
                        temperature: 1,
                        max_completion_tokens: 20000
                    })
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    if (response.status === 401) {
                        localStorage.removeItem('openai_api_key');
                        updateApiStatus();
                        throw new Error('APIキーが無効です。再度設定してください。');
                    }
                    throw new Error(`API Error: ${errorData.error?.message || 'Unknown error'}`);
                }

                const data = await response.json();
                console.log('Full API Response:', JSON.stringify(data, null, 2));
                
                const content = data.choices[0]?.message?.content;
                console.log('Extracted content:', content);
                
                if (!content) {
                    console.error('Empty response details:', {
                        hasChoices: !!data.choices,
                        choicesLength: data.choices?.length,
                        firstChoice: data.choices?.[0],
                        messageExists: !!data.choices?.[0]?.message,
                        contentValue: data.choices?.[0]?.message?.content
                    });
                    throw new Error('AI応答が空です');
                }

                // VBAコードのみを返す
                return {
                    vba_code: content.trim()
                };

            } catch (error) {
                console.error('AI Analysis Error:', error);
                throw error;
            }
        }


        // AI提案表示（簡素化）
        function showAISuggestions(analysis) {
            aiSuggestions.style.display = 'block';
            
            let suggestionsHTML = `
                <div style="margin-bottom: 20px;">
                    <h5 style="color: #e2e8f0; margin-bottom: 12px;">🤖 AIマクロ追加完了</h5>
                    <div style="background: rgba(255,255,255,0.08); border: 1px solid rgba(255, 255, 255, 0.1); padding: 15px; border-radius: 8px;">
                        <div><strong>ユーザー要望:</strong> ${userRequirements}</div>
                        <div style="margin-top: 10px; color: #10b981;"><strong>✅ AIモジュールに追加されました</strong></div>
                    </div>
                </div>
            `;
            
            aiSuggestionsContent.innerHTML = suggestionsHTML;
        }

        // AIレスポンス表示（VBAコードのみ）
        function showAIResponse(result) {
            aiResponse.style.display = 'block';
            
            let responseHTML = `
                <div>
                    <strong>生成されたVBAコード:</strong>
                    <pre style="background: rgba(0, 0, 0, 0.3); border: 1px solid rgba(255, 255, 255, 0.1); padding: 10px; border-radius: 4px; overflow-x: auto; margin-top: 10px;">${result && result.vba_code ? result.vba_code : '生成中...'}</pre>
                </div>
            `;
            
            aiResponseContent.innerHTML = responseHTML;
        }

        // ステータスメッセージ表示
        function showStatus(message, type = 'info') {
            statusMessage.style.display = 'block';
            statusMessage.innerHTML = message;
            statusMessage.style.background = type === 'success' ? 'rgba(16, 185, 129, 0.2)' : 
                                           type === 'error' ? 'rgba(239, 68, 68, 0.2)' : 
                                           'rgba(255,255,255,0.08)';
        }

        // 生成ボタンクリック処理
        generateBtn.addEventListener('click', async () => {
            if (!uploadedCSV) {
                showStatus('⚠️ CSVファイルをアップロードしてください', 'error');
                return;
            }

            generateBtn.disabled = true;
            
            try {
                let analysis;
                
                if (useAI) {
                    // AI機能を使用する場合
                    if (!localStorage.getItem('openai_api_key')) {
                        showStatus('⚠️ OpenAI APIキーを設定してください', 'error');
                        generateBtn.disabled = false;
                        return;
                    }

                    generateBtn.innerHTML = '<span class="loading"></span> AIマクロ生成中...';
                    showStatus('🤖 GPT-5でユーザー指定マクロを生成しています...', 'info');

                    // 基本的なanalysisオブジェクトを生成（シンプル化）
                    analysis = generateDefaultAnalysis();
                    
                } else {
                    // AI機能を使用しない場合
                    generateBtn.innerHTML = '<span class="loading"></span> 基本ツール生成中...';
                    showStatus('📊 基本ツールを生成しています...', 'info');
                    
                    analysis = generateDefaultAnalysis();
                }

                showStatus('📦 ファイルを作成しています...', 'info');

                const zip = new JSZip();
                const dataFolder = zip.folder("data");
                const scriptsFolder = zip.folder("scripts");
                
                // 日本語テキストの文字化け防止：CSVファイルをBOMありUTF-8で確実に保存
                const csvWithBOM = '\ufeff' + uploadedCSV;
                dataFolder.file("data.csv", csvWithBOM);
                
                // データ更新方法の説明ファイルを追加
                const updateInstructionContent = `データ更新方法
========================================

📊 データを更新したい時は：

1. 新しいCSVファイルを用意
2. このファイル（data.csv）を新しいデータで上書き保存
3. 作成されたExcelファイルを開く
4. マクロシートの「📊 データ更新」ボタンをクリック
5. 完了！

⚠️ 重要：
- ファイル名は必ず「data.csv」にしてください
- 文字コードはUTF-8で保存してください
- 列の順序や名前は元のデータと同じにしてください

💡 ヒント：
重要な作業前は「💾 バックアップ」ボタンでファイルを保存することをお勧めします。

========================================`;
                
                dataFolder.file("データ更新方法.txt", '\ufeff' + updateInstructionContent);
                
                // 安全なconfig.json生成（エラーハンドリング強化）
                const configData = {
                    generated_at: new Date().toISOString(),
                    mode: useAI ? 'AI_CustomMacro' : 'Basic_Default',
                    template_type: 'UserCustom',
                    data_columns: csvHeaders || [],
                    user_requirements: userRequirements || '',
                    macro_type: useAI ? 'AI_Generated' : 'Standard'
                };
                
                const configContent = JSON.stringify(configData, null, 2);
                
                scriptsFolder.file("config.json", configContent);
                
                // 常にデフォルトのPowerShellスクリプトを使用（AI使用時も基本構成を維持）
                const ps1Content = generateDefaultPowerShellScript(csvHeaders, analysis, userRequirements);
                
                // PowerShellスクリプトをUTF-8 BOM付きで確実に保存（文字化け完全防止）
                const ps1WithBOM = '\ufeff' + ps1Content;
                scriptsFolder.file("create_excel.ps1", ps1WithBOM);
                
                const cmdContent = generateBatchFile(analysis);
                // バッチファイルはUTF-8 BOMなしで保存（文字化け防止）
                zip.file("setup.cmd", cmdContent);
                
                // 基本VBAは常にデフォルトを使用（AI使用時も基本構成を維持）
                let vbaContent = generateDefaultVBACode(csvHeaders, analysis);
                let aiMacroContent = '';
                
                // AI使用時は追加マクロ機能を生成してAIModule用に分離
                if (useAI && userRequirements) {
                    const additionalMacro = generateAdditionalMacro(userRequirements, csvHeaders, analysis, aiAnalysisResult);
                    if (additionalMacro) {
                        aiMacroContent = additionalMacro;
                    }
                }
                
                // VBAファイルもUTF-8 BOM付きで保存（文字化け完全防止）
                const vbaWithBOM = '\ufeff' + vbaContent;
                
                // AI生成マクロも別ファイルとして保存
                const aiMacroWithBOM = '\ufeff' + aiMacroContent;
                scriptsFolder.file("macro.bas", vbaWithBOM);
                
                // AI生成マクロが存在する場合は別ファイルとして保存
                if (aiMacroContent.trim() !== '') {
                    scriptsFolder.file("ai_macro.bas", aiMacroWithBOM);
                }
                
                const readmeContent = generateAIReadme(analysis);
                zip.file("使い方マニュアル.txt", readmeContent);
                
                const blob = await zip.generateAsync({
                    type: "blob",
                    compression: "DEFLATE",
                    compressionOptions: {
                        level: 6
                    },
                    streamFiles: true
                });
                
                saveAs(blob, `Excel_operationfolder.zip`);
                
                showStatus('✅ 生成完了！ダウンロードが開始されます', 'success');
                generateBtn.innerHTML = useAI ? '🚀 ダウンロード！！zipを解凍してsetup.cmdを実行してね！' : '🚀 ダウンロード！！zipを解凍してsetup.cmdを実行してね！';
                generateBtn.disabled = false;
                
            } catch (error) {
                console.error('Generation error:', error);
                showStatus('❌ エラーが発生しました: ' + error.message, 'error');
                generateBtn.innerHTML = useAI ? '🚀 ダウンロード！！zipを解凍してsetup.cmdを実行してね！' : '🚀 ダウンロード！！zipを解凍してsetup.cmdを実行してね！';
                generateBtn.disabled = false;
            }
        });

        // デフォルト分析生成（シンプル化）
        function generateDefaultAnalysis() {
            return {
                template: 'UserCustom',
                excel_structure: {
                    sheets: ['上手な運用のコツ', 'マクロ', 'サマリ', '集計マスタ', 'データ']
                }
            };
        }


        // AI使用時の追加マクロ生成（AIModule専用）
        function generateAdditionalMacro(userRequirements, headers, analysis, aiAnalysisResult) {
            if (!userRequirements || userRequirements.trim() === '') {
                return generateEmptyAIModule();
            }
            
            // AIが生成したコードのみを格納するシンプルなAIModule
            let aiModuleCode = generateAIModuleHeader();
            
            // AI生成されたVBAコードを直接追加
            if (aiAnalysisResult && aiAnalysisResult.vba_code) {
                aiModuleCode += `' ==========================================
' AI生成VBAコード
' ==========================================

${aiAnalysisResult.vba_code}

`;
            } else {
                aiModuleCode += `' ==========================================
' AI生成コード（要望: ${userRequirements}）
' ==========================================

' AIコード追加予定地

`;
            }
            
            aiModuleCode += generateSimpleAIModuleFooter();
            
            return aiModuleCode;
        }

        // AIModuleヘッダー生成
        function generateAIModuleHeader() {
            return `' ==========================================
' AIModule - AI生成マクロ専用モジュール
' ==========================================
' このモジュールにはAIによって生成されたカスタムマクロが含まれています
' 基本機能はBasicModuleに、AI機能はこのAIModuleに分離されています
' ==========================================


`;
        }

        // シンプルなAIModuleフッター生成
        function generateSimpleAIModuleFooter() {
            return `


' ==========================================
' AIModule - AI生成マクロ専用モジュール終了
' ==========================================
`;
        }

        // 空のAIModule生成（マクロがない場合）
        function generateEmptyAIModule() {
            return generateAIModuleHeader() + `' 現在、AI生成マクロはありません
' ユーザー要望を入力してAI機能を追加してください

' AIコード追加予定地

` + generateSimpleAIModuleFooter();
        }



        // デフォルトVBAコード生成（AI無し）
        function generateDefaultVBACode(headers, analysis) {
            const vbaLines = [
                "' ==========================================",
                "' Basic Excel Auto-Update Macro",
                "' Standard Version (Non-AI)",
                `' Generated: ${new Date().toLocaleDateString('ja-JP')} ${new Date().toLocaleTimeString('ja-JP')}`,
                "' ==========================================",
                "",
                "Sub Basic_UpdateData()",
                "    On Error GoTo ErrorHandler",
                "    ",
                "    Application.ScreenUpdating = False",
                "    Application.DisplayAlerts = False",
                "    ",
                "    Dim ws As Worksheet",
                "    Dim csvPath As String",
                "    ",
                "    Set ws = ThisWorkbook.Sheets(\"データ\")",
                "    csvPath = ThisWorkbook.Path & \"\\\\..\\\\data\\\\data.csv\"",
                "    ",
                "    ' Clear existing data",
                "    ws.Cells.ClearContents",
                "    ",
                "    ' Import CSV",
                "    Dim csvWb As Workbook",
                "    Set csvWb = Workbooks.Open(csvPath)",
                "    csvWb.Sheets(1).UsedRange.Copy",
                "    ws.Cells(1, 1).PasteSpecial xlPasteValues",
                "    csvWb.Close SaveChanges:=False",
                "    Application.CutCopyMode = False",
                "    ",
                "    ' Format headers",
                "    Dim lastCol As Long",
                "    lastCol = ws.Cells(1, ws.Columns.Count).End(xlToLeft).Column",
                "    With ws.Range(ws.Cells(1, 1), ws.Cells(1, lastCol))",
                "        .Font.Bold = True",
                "    End With",
                "    ",
                "    Application.ScreenUpdating = True",
                "    Application.DisplayAlerts = True",
                "    ",
                "    MsgBox \"データの更新が完了しました！\", vbInformation, \"更新完了\"",
                "    Exit Sub",
                "    ",
                "ErrorHandler:",
                "    Application.ScreenUpdating = True",
                "    Application.DisplayAlerts = True",
                "    MsgBox \"エラーが発生しました: \" & Err.Description, vbCritical, \"エラー\"",
                "End Sub",
                "",
                "' ==========================================",
                "' Backup Macro Function",
                "' ==========================================",
                "",
                "Sub Basic_BackupData()",
                "    On Error GoTo BackupErrorHandler",
                "    ",
                "    Application.ScreenUpdating = False",
                "    Application.DisplayAlerts = False",
                "    ",
                "    Dim backupFolder As String",
                "    Dim backupFileName As String",
                "    Dim timeStamp As String",
                "    ",
                "    ' Create timestamp",
                "    timeStamp = Format(Now, \"yyyymmdd\")",
                "    backupFolder = ThisWorkbook.Path & \"\\backup\\\"",
                "    ",
                "    ' Create backup folder if it doesn't exist",
                "    If Dir(backupFolder, vbDirectory) = \"\" Then",
                "        MkDir backupFolder",
                "    End If",
                "    ",
                "    ' Create backup filename using workbook name and date",
                "    Dim workbookName As String",
                "    workbookName = Left(ThisWorkbook.Name, Len(ThisWorkbook.Name) - 5) ' Remove .xlsm extension",
                "    backupFileName = backupFolder & workbookName & \"_\" & timeStamp & \".xlsm\"",
                "    ",
                "    ' Save backup",
                "    ThisWorkbook.SaveCopyAs backupFileName",
                "    ",
                "    Application.ScreenUpdating = True",
                "    Application.DisplayAlerts = True",
                "    ",
                "    MsgBox \"バックアップが完了しました！\" & vbNewLine & backupFileName, vbInformation, \"バックアップ完了\"",
                "    Exit Sub",
                "    ",
                "BackupErrorHandler:",
                "    Application.ScreenUpdating = True",
                "    Application.DisplayAlerts = True",
                "    MsgBox \"バックアップ中にエラーが発生しました: \" & Err.Description, vbCritical, \"バックアップエラー\"",
                "End Sub"
            ];
            
            return vbaLines.join('\r\n');
        }

        // 統一されたREADME生成関数（旧generateDefaultReadme削除）

        // README生成
        function generateAIReadme(analysis) {
            return `=====================================
👨‍💼 わちょんのExcel業務スッキリさん！- 使い方ガイド
=====================================

作成日: ${new Date().toLocaleString('ja-JP')}
あなたの要望: ${userRequirements}

【💡 なぜこのツールを作ったの？】
Excel業務全般で初心者さんが起こしがちな「あるある問題」を解決するために作りました！

- デスクトップにExcelファイルが散らばって、どれが最新かわからない…😵
- フォルダの中がぐちゃぐちゃで、引継ぎの時に大変…💦
- 手動でコピペする運用でミスしちゃった…😱
- データ更新のたびに毎回同じ作業の繰り返しで時間がかかる…マクロを学ぶのも大変…😩

Excel上級者さんも、これらをいちいち指導してられない！

【🎯 このツールでできること】
- マクロ入りExcelファイルと、更新用のプロジェクトフォルダを自動作成
- AI（ChatGPT）があなたの要望に合わせたマクロを追加
- 面倒な設定不要！ダウンロードして実行するだけ
- ベースとなるフォルダやFMTがあることで、初心者さんに業務を任せてもカオスになりにくい！

【📁 ダウンロードしたファイルの中身】
Excel業務スッキリさん/
├── setup.cmd          ← まずはこれをダブルクリック！
├── data/
│   └── data.csv       ← あなたがアップロードしたCSVデータ
├── scripts/           ← 自動実行用ファイル（触らなくてOK）
└── fmt/               ← 実行後にExcelファイルができるフォルダ（自動作成）
    └── backup/        ← バックアップ保存先（自動作成）

【🚀 使い方（超簡単3ステップ）】
1. ダウンロードしたZIPファイルを解凍
2. setup.cmd をダブルクリック
3. 完成！fmtフォルダにExcelファイルができます

【📊 作成されるExcelファイルの中身】
■ データシート
- あなたのCSVデータがキレイに整理されています

■ 上手な運用のコツシート
- このツールを効率的に使うためのガイド
- フォルダ構造の使い分けや引継ぎのポイントを説明

■ 集計マスタシート
- 日付マスタや分類マスタのサンプルとSUMIFS活用例
- データシートを直接触らずに集計するためのテクニック集

■ サマリシート  
- データの件数や作成日時が表示されます

■ マクロシート
- 「📊 データ更新」ボタン：data.csvを新しいデータに差し替えてから押すと、Excelの内容が自動更新されます
- 「💾 バックアップ」ボタン：押すと現在のExcelファイルがbackupフォルダに日時付きで保存されます
- AI追加マクロ：あなたの要望で作ったカスタムマクロが利用できます

【❓ うまくいかない時は】
Q: setup.cmdを実行してもエラーが出る
A: 右クリック→「管理者として実行」を試してください

Q: Excelファイルが文字化けしている  
A: 日本語対応済みです。Excelのバージョンが古い可能性があります

Q: AIマクロが動かない
A: Excelでマクロを有効化してください（警告が出たら「有効にする」をクリック）

【💻 必要な環境】
- Windows 10または11
- Microsoft Excel 2016以降
- インターネット接続（AI機能使用時のみ）

【✨ このツールの特徴】
✅ 初心者でも簡単！専門知識不要
✅ 日本語完全対応（文字化けしません）
✅ AIが自動でマクロを作成
✅ 面倒な設定は一切不要

【🔄 データを更新したい時のおすすめ手順】
1. 新しいCSVファイルを用意
2. data/data.csv を新しいファイルに差し替え
3. 作成されたExcelファイルを開く
4. マクロシートの「📊 データ更新」ボタンをクリック
5. 完了！新しいデータでExcelが更新されます

※重要な作業前は「💾 バックアップ」ボタンでfmtをを保存することをお勧めします

【✨ 最後に】
もしこのツールがいいなと思ったら、わちょんのゆっくりITのチャンネル登録、動画視聴、メンバーシップ等で応援いただけると嬉しいです！
https://www.youtube.com/channel/UCc1sntWEyGXMhH0fXI5mMiQ/

=====================================
© 2025 わちょんのゆっくりIT
=====================================`;
        }