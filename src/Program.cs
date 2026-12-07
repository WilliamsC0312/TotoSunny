using System;
using System.Linq;
using System.Net;
using System.Runtime.InteropServices;
using System.Threading;
using System.Windows.Forms;

namespace TotoSunny
{
    public static class Program
    {
        [DllImport("user32.dll")]
        private static extern bool SetProcessDPIAware();

        private const string MutexName = "Local\\TotoSunny.SingleInstance.v1";
        private const string RestoreSignalName = "Local\\TotoSunny.Restore.v1";

        [STAThread]
        public static int Main(string[] args)
        {
            ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;

            if (args.Contains("--enable-startup"))
            {
                StartupManager.Set(true);
                return 0;
            }
            if (args.Contains("--disable-startup"))
            {
                StartupManager.Set(false);
                return 0;
            }

            bool created;
            using (var mutex = new Mutex(true, MutexName, out created))
            {
                if (!created)
                {
                    try
                    {
                        using (var signal = EventWaitHandle.OpenExisting(RestoreSignalName))
                            signal.Set();
                    }
                    catch { }
                    return 0;
                }

                try { SetProcessDPIAware(); } catch { }
                Application.EnableVisualStyles();
                Application.SetCompatibleTextRenderingDefault(false);

                var form = new MainForm();
                var restoreEvent = new EventWaitHandle(false, EventResetMode.AutoReset, RestoreSignalName);
                var registration = ThreadPool.RegisterWaitForSingleObject(restoreEvent, (state, timedOut) =>
                {
                    try
                    {
                        if (!form.IsDisposed && form.IsHandleCreated)
                            form.BeginInvoke((Action)(() => { if (!form.IsDisposed) form.RestoreWindow(); }));
                    }
                    catch { }
                }, null, Timeout.Infinite, false);

                try
                {
                    Application.Run(form);
                }
                finally
                {
                    registration.Unregister(null);
                    restoreEvent.Dispose();
                }
            }

            return 0;
        }
    }
}
