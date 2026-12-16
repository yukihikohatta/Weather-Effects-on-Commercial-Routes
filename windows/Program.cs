using System.Diagnostics;
using System.Reflection;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

static class Program
{
    const string Host = "dispatch-weather.local";
    static CoreWebView2Environment Env;
    static string WebDir;

    [STAThread]
    static void Main()
    {
        ApplicationConfiguration.Initialize();
        var baseDir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "DispatchWeather");
        WebDir = Path.Combine(baseDir, "web");
        ExtractWeb();
        var form = CreateWindow("Dispatch Weather", 1400, 900, baseDir, null);
        Application.Run(form);
    }

    static void ExtractWeb()
    {
        Directory.CreateDirectory(WebDir);
        var asm = Assembly.GetExecutingAssembly();
        foreach (var name in asm.GetManifestResourceNames().Where(n => n.StartsWith("web/")))
        {
            using var s = asm.GetManifestResourceStream(name);
            using var f = File.Create(Path.Combine(WebDir, name.Substring(4)));
            s.CopyTo(f);
        }
    }

    static Form CreateWindow(string title, int w, int h, string dataDir, CoreWebView2NewWindowRequestedEventArgs popup)
    {
        var form = new Form { Text = title, Width = w, Height = h, StartPosition = FormStartPosition.CenterScreen };
        try { form.Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch { }
        var web = new WebView2 { Dock = DockStyle.Fill };
        form.Controls.Add(web);
        CoreWebView2Deferral deferral = popup?.GetDeferral();
        form.Load += async (_, _) =>
        {
            try
            {
                Env ??= await CoreWebView2Environment.CreateAsync(null, Path.Combine(dataDir, "WebView2"));
                await web.EnsureCoreWebView2Async(Env);
            }
            catch (Exception ex)
            {
                MessageBox.Show("Microsoft Edge WebView2 Runtime is required.\nInstall it from https://go.microsoft.com/fwlink/p/?LinkId=2124703\n\n" + ex.Message, "Dispatch Weather");
                form.Close();
                return;
            }
            var core = web.CoreWebView2;
            core.SetVirtualHostNameToFolderMapping(Host, WebDir, CoreWebView2HostResourceAccessKind.Allow);
            core.DocumentTitleChanged += (_, _) => { if (!string.IsNullOrEmpty(core.DocumentTitle)) form.Text = core.DocumentTitle; };
            core.WindowCloseRequested += (_, _) => form.Close();
            core.NewWindowRequested += (_, e) =>
            {
                var uri = e.Uri ?? "";
                if (uri.StartsWith("http", StringComparison.OrdinalIgnoreCase) && !uri.Contains(Host))
                {
                    e.Handled = true;
                    Process.Start(new ProcessStartInfo(uri) { UseShellExecute = true });
                    return;
                }
                CreateWindow("Report", 1000, 800, dataDir, e).Show();
            };
            core.NavigationStarting += (_, e) =>
            {
                var uri = e.Uri ?? "";
                if (uri.StartsWith("http", StringComparison.OrdinalIgnoreCase) && !uri.Contains(Host))
                {
                    e.Cancel = true;
                    Process.Start(new ProcessStartInfo(uri) { UseShellExecute = true });
                }
            };
            if (popup != null) { popup.NewWindow = core; popup.Handled = true; deferral.Complete(); }
            else core.Navigate($"https://{Host}/index.html");
        };
        return form;
    }
}
