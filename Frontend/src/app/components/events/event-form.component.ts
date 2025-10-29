import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EventService, EventFormPayload } from '../../services/event.service';
import { ActivatedRoute, Router } from '@angular/router';
import { formatDate } from '@angular/common';

@Component({
  selector: 'app-event-form',
  templateUrl: './event-form.component.html',
  styleUrls: ['./event-form.component.css']
})
export class EventFormComponent implements OnInit {
  eventForm: FormGroup;
  isSubmitting = false;
  isEditMode = false;
  private eventId?: number;

  eventTypes: string[] = [];
  eventGenres: string[] = [];
  activityCategories: string[] = [];
  visitorCategories: string[] = [];
  locations: string[] = [];

  constructor(private fb: FormBuilder, 
    private eventService: EventService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.eventForm = this.fb.group({
      date: ['', Validators.required],
      day: [''],
      location: ['', Validators.required],
      eventType: ['', Validators.required],
      eventName: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
      eventGenre: [''],
      activityCategory: [''],
      visitorCategory: ['', Validators.required],
      institution: [''],
      footfall: ['', [Validators.min(1), Validators.max(10000)]]
    });
  }

  ngOnInit(): void {
    // Fetch dropdown data from backend
    this.eventService.getEventTypes().subscribe({
      next: data => { this.eventTypes = data.map((x: any) => x.name); },
      error: err => { console.error('Failed to load event types', err); }
    });
    this.eventService.getEventGenres().subscribe({
      next: data => { this.eventGenres = data.map((x: any) => x.name); },
      error: err => { console.error('Failed to load event genres', err); }
    });
    this.eventService.getActivityCategories().subscribe({
      next: data => { this.activityCategories = data.map((x: any) => x.name); },
      error: err => { console.error('Failed to load activity categories', err); }
    });
    this.eventService.getVisitorCategories().subscribe({
      next: data => { this.visitorCategories = data.map((x: any) => x.name); },
      error: err => { console.error('Failed to load visitor categories', err); }
    });
    this.eventService.getLocations().subscribe({
      next: data => { this.locations = data.map((x: any) => x.name); },
      error: err => { console.error('Failed to load locations', err); }
    });

    // Auto-populate day based on selected date
    this.eventForm.get('date')?.valueChanges.subscribe(date => {
      if (date) {
        const selectedDate = date instanceof Date ? date : new Date(date);
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        this.eventForm.patchValue({ day: days[selectedDate.getDay()] });
      }
    });
     // Detect edit mode
    this.route.paramMap.subscribe(params => {
      const idParam = params.get('id');
      if (idParam) {
        this.isEditMode = true;
        this.eventId = +idParam;
        this.loadEvent(this.eventId);
      }
    });
  }

  private loadEvent(id: number): void {
    this.isSubmitting = true;
    this.eventService.getEventById(id).subscribe({
      next: ev => {
         // Convert backend DateTime string to Date object for the date picker
      const eventDate = new Date(ev.date);
      this.eventForm.patchValue({
        ...ev,
        date: eventDate
      });
       // this.eventForm.patchValue(ev);
      },
      error: () => {
        alert('Failed to load event');
        this.router.navigate(['/events']);
      },
      complete: () => this.isSubmitting = false
    });
  }

  onSubmit(): void {
    if (this.eventForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    // Autofill empty fields with 'NIL', and footfall with 0
    const autofillFields = Object.keys(this.eventForm.controls);
    autofillFields.forEach(field => {
      const control = this.eventForm.get(field);
      if (control) {
        if ((control.value === null || control.value === undefined || control.value === '') && field !== 'footfall') {
          control.setValue('NIL');
        }
        if (field === 'footfall' && (control.value === null || control.value === undefined || control.value === '')) {
          control.setValue(0);
        }
      }
    });

    // If eventType is not 'Event' or 'Workshop', set eventGenre and activityCategory to '??'
    const eventType = this.eventForm.get('eventType')?.value;
    if (eventType !== 'Event' && eventType !== 'Workshop') {
      this.eventForm.patchValue({ eventGenre: '??', activityCategory: '??' });
    }

    this.isSubmitting = true;
    const payload = this.eventForm.value as EventFormPayload;

    if (this.isEditMode && this.eventId != null) {
      // UPDATE existing event
      payload.id = this.eventId;
      this.eventService.updateEvent(this.eventId, payload).subscribe({
        next: response => {
          alert('Event updated successfully!');
          this.router.navigate(['/events']);
        },
        error: err => {
          console.error('Error updating event:', err);
          alert('Error occurred while updating. Please try again.');
          this.isSubmitting = false;
        }
      });
    } else {
      // CREATE new event
      this.eventService.createEvent(payload).subscribe({
        next: response => {
          alert('Event created successfully!');
          this.eventForm.reset();
        },
        error: err => {
          console.error('Error creating event:', err);
          alert('Error occurred while creating. Please try again.');
          this.isSubmitting = false;
        },
        complete: () => {
          this.isSubmitting = false;
        }
      });
    }
  }

//  onSubmit(): void {
//   if (this.eventForm.valid) {
//     this.isSubmitting = true;
//     const payload: EventFormPayload = this.eventForm.value;
//     this.eventService.createEvent(payload).subscribe({
//       next: response => {
//         console.log('Created:', response);
//         alert('Event created successfully!');
//         this.eventForm.reset();
//       },
//       error: err => {
//         console.error('Error creating event:', err);
//         alert('There was an error. Please try again.');
//       },
//       complete: () => { this.isSubmitting = false; }
//     });
//   } else {
//     this.markFormGroupTouched();
//   }
// }



  clearForm(): void {
    this.eventForm.reset();
    this.eventForm.markAsUntouched();
  }

  private markFormGroupTouched(): void {
    Object.keys(this.eventForm.controls).forEach(key => {
      const control = this.eventForm.get(key);
      if (control) {
        control.markAsTouched();
      }
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.eventForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getErrorMessage(fieldName: string): string {
    const field = this.eventForm.get(fieldName);
    if (field && field.errors) {
      if (field.errors['required']) {
        return `${this.getFieldDisplayName(fieldName)} is required`;
      }
      if (field.errors['minlength']) {
        return `${this.getFieldDisplayName(fieldName)} must be at least ${field.errors['minlength'].requiredLength} characters`;
      }
      if (field.errors['min']) {
        return `${this.getFieldDisplayName(fieldName)} must be at least ${field.errors['min'].min}`;
      }
      if (field.errors['max']) {
        return `${this.getFieldDisplayName(fieldName)} must be at most ${field.errors['max'].max}`;
      }
    }
    return '';
  }

  private getFieldDisplayName(fieldName: string): string {
    const displayNames: { [key: string]: string } = {
      'date': 'Date',
      'day': 'Day',
      'location': 'Location',
      'eventType': 'Event Type',
      'eventName': 'Event Name',
      'description': 'Description',
      'eventGenre': 'Event Genre',
      'activityCategory': 'Activity Category',
      'visitorCategory': 'Visitor Category',
      'institution': 'Institution/NGO Name',
      'footfall': 'Expected Footfall'
    };
    return displayNames[fieldName] || fieldName;
  }

  get showGenreAndCategory(): boolean {
    const type = this.eventForm.get('eventType')?.value;
    return type === 'Workshop' || type === 'Event';
  }
}
