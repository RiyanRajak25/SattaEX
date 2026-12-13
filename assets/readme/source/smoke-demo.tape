Output assets/readme/smoke-demo.gif
Set Shell "powershell"
Set FontSize 18
Set Width 1040
Set Height 440
Set Framerate 15
Set Theme "TokyoNight"
Set Padding 22
Set WindowBar Colorful
Set BorderRadius 12

Hide
Type "function prompt { 'PS sattaex> ' }; cls"
Enter
Sleep 2s
Show

Type '$f = Get-ChildItem js -Recurse -Filter *.js; foreach($x in $f){ node --check $x.FullName }; "JS_OK=$($f.Count)"'
Sleep 300ms
Enter
Wait+Screen@25s /JS_OK=18/

Type '(Get-ChildItem supabase\migrations\*.sql | Sort-Object Name).Name -join " -> "'
Sleep 300ms
Enter
Wait+Screen@15s /003_settle_round\.sql/
Sleep 2.5s
