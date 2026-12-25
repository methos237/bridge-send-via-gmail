#target bridge

if (BridgeTalk.appName == "bridge") {
    // Define shared settings file location in Bridge's User Data folder
    var settingsFile = new File(Folder.userData + "/Bridge_Gmail_Settings.txt");

    // Helper: Load settings or return defaults
    function loadGmailSettings() {
        var data = {
            user: "",
            pass: "",
            subject: "Photos from Adobe Bridge ({count} files)",
            body: "Hi,\n\nPlease find the attached images.\n\nBest,"
        };
        if (settingsFile.exists) {
            settingsFile.encoding = "UTF-8";
            settingsFile.open("r");
            var content = settingsFile.read();
            settingsFile.close();
            try {
                // Parse simple key=value lines
                var lines = content.split("\n");
                for (var i = 0; i < lines.length; i++) {
                    var idx = lines[i].indexOf("=");
                    if (idx > -1) {
                        var k = lines[i].substring(0, idx);
                        var v = lines[i].substring(idx + 1).replace(/\\n/g, "\n");
                        data[k] = v;
                    }
                }
            } catch (e) {}
        }
        return data;
    }

    // Helper: Save settings to disk
    function saveGmailSettings(data) {
        settingsFile.encoding = "UTF-8";
        settingsFile.open("w");
        settingsFile.writeln("user=" + data.user);
        settingsFile.writeln("pass=" + data.pass);
        settingsFile.writeln("subject=" + data.subject.replace(/\r?\n/g, "\\n"));
        settingsFile.writeln("body=" + data.body.replace(/\r?\n/g, "\\n"));
        settingsFile.close();
    }

    // Add "Gmail Settings..." to the Tools menu
    var settingsMenuId = "gmailSettingsCmd";
    if (MenuElement.find(settingsMenuId) != null) {
        MenuElement.find(settingsMenuId).remove();
    }

    var settingsCmd = MenuElement.create("command", "Gmail Settings...", "at the end of Tools", settingsMenuId);

    settingsCmd.onSelect = function () {
        var current = loadGmailSettings();

        var dlg = new Window("dialog", "Bridge Gmail Settings");
        dlg.orientation = "column";
        dlg.alignChildren = ["fill", "top"];
        dlg.preferredSize.width = 420;

        // Gmail Address
        var userGrp = dlg.add("group");
        userGrp.add("statictext", undefined, "Gmail Address:").preferredSize.width = 110;
        var userInput = userGrp.add("edittext", undefined, current.user);
        userInput.alignment = ["fill", "center"];

        // App Password
        var passGrp = dlg.add("group");
        passGrp.add("statictext", undefined, "App Password:").preferredSize.width = 110;
        var passInput = passGrp.add("edittext", undefined, current.pass, { noecho: true });
        passInput.alignment = ["fill", "center"];

        // Default Subject
        var subGrp = dlg.add("group");
        subGrp.add("statictext", undefined, "Default Subject:").preferredSize.width = 110;
        var subInput = subGrp.add("edittext", undefined, current.subject);
        subInput.alignment = ["fill", "center"];

        dlg.add("statictext", undefined, "Tip: Use {count} in the subject to auto-insert the number of selected files.");

        // Default Body
        dlg.add("statictext", undefined, "Default Message Body:");
        var bodyInput = dlg.add("edittext", undefined, current.body, { multiline: true });
        bodyInput.preferredSize.height = 110;

        // Buttons
        var btnGrp = dlg.add("group");
        btnGrp.alignment = ["right", "bottom"];
        btnGrp.add("button", undefined, "Cancel", { name: "cancel" });
        var saveBtn = btnGrp.add("button", undefined, "Save Settings", { name: "ok" });

        saveBtn.onClick = function () {
            saveGmailSettings({
                user: userInput.text,
                pass: passInput.text,
                subject: subInput.text,
                body: bodyInput.text
            });
            dlg.close(1);
            alert("Gmail settings saved!");
        };

        dlg.show();
    };
}
