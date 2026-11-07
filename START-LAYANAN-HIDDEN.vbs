' START-LAYANAN-HIDDEN.vbs - menjalankan run-system.ps1 start tanpa jendela.
' Dipasang di folder Startup Windows: setelah PC nyala, MySQL+Web+Go
' otomatis disiapkan. Browser TIDAK ikut dibuka (pakai shortcut Outlixa).
Dim sh
Set sh = CreateObject("WScript.Shell")
sh.CurrentDirectory = "C:\Users\user\Documents\GitHub\Outlixa_POS_SaaS"
sh.Run "powershell.exe -NoProfile -ExecutionPolicy Bypass -File run-system.ps1 start", 0, False
