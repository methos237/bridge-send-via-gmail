#target bridge

if (BridgeTalk.appName == "bridge") {
    var settingsFile = new File(Folder.userData + "/Bridge_Gmail_Settings.txt");

    function getSavedSettings() {
        var data = {
            user: "",
            pass: "",
            subject: "Photos from Adobe Bridge ({count} files)",
            body: "Hi,\n\nPlease find the attached images.\n\nBest,"
        };
        if (settingsFile.exists) {
            settingsFile.encoding = "UTF-8";
            settingsFile.open("r");
            var lines = settingsFile.read().split("\n");
            settingsFile.close();
            for (var i = 0; i < lines.length; i++) {
                var idx = lines[i].indexOf("=");
                if (idx > -1) {
                    var k = lines[i].substring(0, idx);
                    var v = lines[i].substring(idx + 1).replace(/\\n/g, "\n");
                    data[k] = v;
                }
            }
        }
        return data;
    }

    var menuId = "sendViaGmailCmd";
    if (MenuElement.find(menuId) != null) {
        MenuElement.find(menuId).remove();
    }

    var gmailCmd = MenuElement.create("command", "Send via Gmail...", "at the end of Thumbnail", menuId);

    gmailCmd.onDisplay = function () {
        this.enabled = (app.document.selections.length > 0);
    };

    gmailCmd.onSelect = function () {
        var cfg = getSavedSettings();

        if (!cfg.user || !cfg.pass) {
            alert("Please configure your Gmail Address and App Password first under Tools > Gmail Settings...");
            return;
        }

        var sels = app.document.selections;
        var filePaths = [];
        var totalBytes = 0;
        var MAX_BYTES = 20 * 1024 * 1024; // 20 MB in bytes - 25 MB limit for Gmail with files + MMIE Encoding Overhead

        for (var i = 0; i < sels.length; i++) {
            if (!sels[i].container && sels[i].spec instanceof File) {
                filePaths.push(sels[i].spec.fsName);
                totalBytes += sels[i].spec.length;
            }
        }

        if (filePaths.length === 0) {
            alert("Please select at least one image file.");
            return;
        }

        // Check if total size exceeds Gmail's 25 MB limit
        if (totalBytes > MAX_BYTES) {
            var totalMB = (totalBytes / (1024 * 1024)).toFixed(2);
            alert(
                "Attachment Limit Exceeded\n\n" +
                "Current total size: " + totalMB + " MB (" + filePaths.length + " files)\n" +
                "Gmail limit: 20.00 MB\n\n" +
                "Please select fewer or smaller files and try again."
            );
            return;
        }

        showEmailDialog(filePaths, cfg, totalBytes);
    };

    function showEmailDialog(filePaths, cfg, totalBytes) {
        var sizeMB = (totalBytes / (1024 * 1024)).toFixed(2);
        var dlg = new Window("dialog", "Send " + filePaths.length + " File(s) via Gmail (" + sizeMB + " MB / 20 MB)");
        dlg.orientation = "column";
        dlg.alignChildren = ["fill", "top"];
        dlg.preferredSize.width = 400;

        // Recipient Input
        var toGroup = dlg.add("group");
        toGroup.add("statictext", undefined, "To:").preferredSize.width = 60;
        var toInput = toGroup.add("edittext", undefined, "");
        toInput.alignment = ["fill", "center"];

        // Pre-fill Subject and replace {count} placeholder
        var parsedSubject = cfg.subject.replace(/\{count\}/g, filePaths.length);
        var subGroup = dlg.add("group");
        subGroup.add("statictext", undefined, "Subject:").preferredSize.width = 60;
        var subInput = subGroup.add("edittext", undefined, parsedSubject);
        subInput.alignment = ["fill", "center"];

        // Pre-fill Body
        dlg.add("statictext", undefined, "Message:");
        var bodyInput = dlg.add("edittext", undefined, cfg.body, { multiline: true });
        bodyInput.preferredSize.height = 100;

        // Buttons
        var btnGroup = dlg.add("group");
        btnGroup.alignment = ["right", "bottom"];
        btnGroup.add("button", undefined, "Cancel", { name: "cancel" });
        var sendBtn = btnGroup.add("button", undefined, "Send Email", { name: "ok" });

        sendBtn.onClick = function () {
            if (toInput.text === "" || toInput.text.indexOf("@") === -1) {
                alert("Please enter a valid recipient email address.");
                return;
            }
            dlg.close(1);
        };

        if (dlg.show() === 1) {
            if ($.os.indexOf("Windows") !== -1) {
                sendViaWindowsPowerShell(cfg.user, cfg.pass, toInput.text, subInput.text, bodyInput.text, filePaths);
            } else {
                sendViaMacPython(cfg.user, cfg.pass, toInput.text, subInput.text, bodyInput.text, filePaths);
            }
        }
    }

    function sendViaWindowsPowerShell(user, pass, toAddr, subject, body, filePaths) {
        var psFile = new File(Folder.temp + "/bridge_gmail_send.ps1");
        psFile.encoding = "UTF-8";
        psFile.open("w");

        var attachmentsList = [];
        for (var i = 0; i < filePaths.length; i++) {
            attachmentsList.push('"' + filePaths[i].replace(/"/g, '`"') + '"');
        }

        var script = [
            '$From = "' + user + '"',
            '$To = "' + toAddr + '"',
            '$Subject = "' + subject.replace(/"/g, '`"') + '"',
            '$Body = @"\n' + body + '\n"@',
            '$Password = ConvertTo-SecureString "' + pass.replace(/\s+/g, '') + '" -AsPlainText -Force',
            '$Credential = New-Object System.Management.Automation.PSCredential($From, $Password)',
            '$Attachments = @(' + attachmentsList.join(", ") + ')',
            'try {',
            '    Send-MailMessage -From $From -To $To -Subject $Subject -Body $Body -SmtpServer ("smtp." + "gmail.com") -Port 587 -UseSsl -Credential $Credential -Attachments $Attachments -ErrorAction Stop',
            '    Add-Type -AssemblyName PresentationFramework',
            '    [System.Windows.MessageBox]::Show("Email sent successfully!", "Adobe Bridge")',
            '} catch {',
            '    Add-Type -AssemblyName PresentationFramework',
            '    [System.Windows.MessageBox]::Show("Failed to send email: " + $_.Exception.Message, "Adobe Bridge Error")',
            '}',
            'Remove-Item -Path $MyInvocation.MyCommand.Path -Force'
        ].join("\n");

        psFile.write(script);
        psFile.close();

        // Use a VBScript launcher to run PowerShell completely hidden (0 = hidden window)
        var vbsFile = new File(Folder.temp + "/bridge_gmail_run.vbs");
        vbsFile.open("w");
        vbsFile.writeln('Set WshShell = CreateObject("WScript.Shell")');
		vbsFile.writeln('WshShell.Run "powershell.exe -ExecutionPolicy Bypass -WindowStyle Hidden -File ""' + psFile.fsName + '""", 0, True');
        vbsFile.writeln('CreateObject("Scripting.FileSystemObject").DeleteFile WScript.ScriptFullName');
        vbsFile.close();

        vbsFile.execute();
    }

    function sendViaMacPython(user, pass, toAddr, subject, body, filePaths) {
        var pyFile = new File(Folder.temp + "/bridge_gmail_send.py");
        pyFile.encoding = "UTF-8";
        pyFile.open("w");

        var pyPaths = [];
        for (var i = 0; i < filePaths.length; i++) {
            pyPaths.push('r"""' + filePaths[i] + '"""');
        }

        var pyScript = [
            'import smtplib, os, subprocess',
            'from email.message import EmailMessage',
            'msg = EmailMessage()',
            'msg["Subject"] = """' + subject.replace(/"/g, '\\"') + '"""',
            'msg["From"] = "' + user + '"',
            'msg["To"] = "' + toAddr + '"',
            'msg.set_content("""' + body.replace(/"/g, '\\"') + '""")',
            'files = [' + pyPaths.join(", ") + ']',
            'for f in files:',
            '    with open(f, "rb") as fp:',
            '        msg.add_attachment(fp.read(), maintype="application", subtype="octet-stream", filename=os.path.basename(f))',
            'try:',
            '    with smtplib.SMTP_SSL("smtp." + "gmail.com", 465) as smtp:',
            '        smtp.login("' + user + '", "' + pass.replace(/\s+/g, '') + '")',
            '        smtp.send_message(msg)',
            '    subprocess.run(["osascript", "-e", \'display notification "Email sent successfully!" with title "Adobe Bridge"\'])',
            'except Exception as e:',
            '    subprocess.run(["osascript", "-e", f\'display dialog "Failed to send: {e}" with title "Adobe Bridge Error"\'])',
            'os.remove(__file__)'
        ].join("\n");

        pyFile.write(pyScript);
        pyFile.close();

        app.system('python3 "' + pyFile.fsName + '" &');
    }
}
