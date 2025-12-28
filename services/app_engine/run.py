from app import create_app, db
from app.models import Application, Version, Email, Enquiry, Notification

app = create_app()

@app.shell_context_processor
def make_shell_context():
    return {'db': db, 'Application': Application, 'Version': Version, 'Email': Email, 'Enquiry': Enquiry, 'Notification': Notification}

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)
