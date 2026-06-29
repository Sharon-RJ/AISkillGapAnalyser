import sys
try:
    from main import app
    print("App loaded OK")
    routes = [r.path for r in app.routes]
    print("Routes:", routes)
except Exception as e:
    print("ERROR:", e)
    import traceback
    traceback.print_exc()
