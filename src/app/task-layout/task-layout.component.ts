import { Component, OnInit } from '@angular/core';
import { ModalController, IonicModule } from '@ionic/angular';
import { TaskService } from '../core/services/task.service';
import { createOutline, trashOutline, eyeOutline } from 'ionicons/icons';
import { TaskFormModalComponent } from '../task-form-modal/task-form-modal.component';
import { addIcons } from 'ionicons';

@Component({
  selector: 'app-task-layout',
  templateUrl: './task-layout.component.html',
  styleUrls: ['./task-layout.component.scss'],
  imports: [IonicModule],
})
export class TaskLayoutComponent  implements OnInit {

  constructor(private modalTaskController: ModalController, private taskService: TaskService) {
    addIcons({
          'create-outline': createOutline,
          'trash-outline': trashOutline,
          'eye-outline': eyeOutline
        });
  }

  ngOnInit() {}

  async modalCreaTareas() {
     const modalTask = await this.modalTaskController.create({
      component: TaskFormModalComponent,
      cssClass: 'task-form-modal.component.scss'
    });

    await modalTask.present();

    // Recogemos la tarea cuando el usuario pulsa "Añadir Tarea"
    const { data, role } = await modalTask.onWillDismiss();

    if (role === 'confirm' && data) {
      // Guardamos en la instancia central del servicio
      this.taskService.aniadirTarea(data);

      // Volvemos a mostrar todas las tareas refrescando la vista
      this.taskService.mostrarTareas();
    }
  }

  eliminarTareas() {
    console.warn("Has seleccionado la opción de limpiar historial de tareas");
    this.taskService.limpiarHistorialTareas();
  }
}
