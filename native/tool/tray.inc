
  flutter::MethodChannel<flutter::EncodableValue> reminders(
    flutter_controller_->engine()->messenger(),"tpv/reminders",
    &flutter::StandardMethodCodec::GetInstance());
  reminders.SetMethodCallHandler([this](const auto& call, auto result) {
    if (call.method_name() != "notify") {result->NotImplemented(); return;}
    NOTIFYICONDATAW n = {};
    n.cbSize = sizeof(n);
    n.hWnd = GetHandle();
    n.uID = 1;
    n.uFlags = NIF_ICON | NIF_TIP;
    n.hIcon = reinterpret_cast<HICON>(GetClassLongPtrW(n.hWnd, GCLP_HICON));
    if (!n.hIcon) n.hIcon = LoadIconW(nullptr, IDI_INFORMATION);
    wcscpy_s(n.szTip,L"TPV");
    Shell_NotifyIconW(NIM_ADD,&n);
    n.uFlags = NIF_INFO;
    n.dwInfoFlags = NIIF_INFO;
    wcscpy_s(n.szInfoTitle,L"TPV");
    const auto* text = std::get_if<std::string>(call.arguments());
    if (text) MultiByteToWideChar(CP_UTF8,0,text->c_str(),-1,n.szInfo,256);
    const bool ok = Shell_NotifyIconW(NIM_MODIFY,&n)!=FALSE;
    result->Success(flutter::EncodableValue(ok));
  });

