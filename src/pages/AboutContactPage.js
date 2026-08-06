import React, { useState } from "react";

function AboutContactPage() {
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setFormData({ name: "", email: "", subject: "", message: "" });
  };

  return (
    <div className="container py-4">
      <div className="text-center mb-5">
        <h2 className="fw-bold mb-0">About UniLibrary & Contact Us</h2>
      </div>

      <div className="row g-4 mb-5">
        <div className="col-md-6">
          <div className="card border-0 shadow-sm p-4 h-100 rounded-3">
            <h4 className="fw-bold text-primary mb-3">Our Mission</h4>
            <p className="text-secondary leading-relaxed">
              UniLibrary is dedicated to fostering knowledge, research, and learning across the university community. 
              Our digital portal allows students to effortlessly explore catalog items, review author biographies, 
              and reserve books online for quick pickup.
            </p>

            <h5 className="fw-bold mt-4 mb-3">Library Hours</h5>
            <ul className="list-unstyled text-secondary">
              <li className="mb-2"><i className="bi bi-clock me-2 text-primary"></i> <strong>Monday - Thursday:</strong> 8:00 AM - 8:00 PM</li>
              <li className="mb-2"><i className="bi bi-clock me-2 text-primary"></i> <strong>Friday:</strong> 8:00 AM - 5:00 PM</li>
              <li className="mb-2"><i className="bi bi-clock me-2 text-primary"></i> <strong>Saturday:</strong> 10:00 AM - 4:00 PM</li>
              <li><i className="bi bi-x-circle me-2 text-danger"></i> <strong>Sunday:</strong> Closed</li>
            </ul>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card border-0 shadow-sm p-4 rounded-3">
            <h4 className="fw-bold text-primary mb-3">Get in Touch</h4>

            {submitted && (
              <div className="alert alert-success alert-dismissible fade show" role="alert">
                <i className="bi bi-check-circle-fill me-2"></i>
                Thank you! Your message has been sent successfully. We will reply shortly.
                <button type="button" className="btn-close" onClick={() => setSubmitted(false)}></button>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Full Name</label>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="Enter your name" 
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Email Address</label>
                <input 
                  type="email" 
                  className="form-control" 
                  placeholder="student@university.edu" 
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Subject</label>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="Inquiry subject" 
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Message</label>
                <textarea 
                  className="form-control" 
                  rows="4" 
                  placeholder="Write your message or inquiry here..." 
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  required
                ></textarea>
              </div>
              <button type="submit" className="btn btn-primary w-100">Send Message</button>
            </form>
          </div>
        </div>
      </div>

      <div className="bg-light p-4 rounded-3 border">
        <h4 className="fw-bold mb-3">Frequently Asked Questions</h4>
        <div className="accordion" id="faqAccordion">
          <div className="accordion-item">
            <h2 className="accordion-header">
              <button className="accordion-button fw-semibold" type="button" data-bs-toggle="collapse" data-bs-target="#faq1">
                How many books can I reserve at once?
              </button>
            </h2>
            <div id="faq1" className="accordion-collapse collapse show" data-bs-parent="#faqAccordion">
              <div className="accordion-body text-secondary">
                Students can reserve up to 5 active books simultaneously.
              </div>
            </div>
          </div>

          <div className="accordion-item">
            <h2 className="accordion-header">
              <button className="accordion-button collapsed fw-semibold" type="button" data-bs-toggle="collapse" data-bs-target="#faq2">
                What is the maximum borrowing period?
              </button>
            </h2>
            <div id="faq2" className="accordion-collapse collapse" data-bs-parent="#faqAccordion">
              <div className="accordion-body text-secondary">
                Standard book reservations allow for up to 14 consecutive calendar days.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AboutContactPage;
