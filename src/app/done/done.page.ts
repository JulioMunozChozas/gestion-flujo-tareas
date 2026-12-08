import { Component, OnInit } from '@angular/core';
import { ExploreContainerComponentModule } from '../explore-container/explore-container.module';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../core/services/task.service';
import { TaskLayoutComponent } from '../task-layout/task-layout.component';

@Component({
  standalone: true,
  selector: 'app-done',
  templateUrl: './done.page.html',
  styleUrls: ['./done.page.scss'],
  imports: [IonicModule, CommonModule, FormsModule, ExploreContainerComponentModule, TaskLayoutComponent],
})
export class DonePage implements OnInit {
  listaTareas: any[] = [];

  constructor(private taskService: TaskService) { }

  ngOnInit() {
    console.info("Parte Done de la aplicación");
  }

  /* Ejecutamos automáticamente para la pestaña "Completada" */
  ionViewWillEnter() {
    this.mostrarTareas();
  }

  /* Mostramos las tareas en la pestaña Done */
  mostrarTareas() {
    const tareas = this.taskService.obtenerTareas() || [];

    this.listaTareas = tareas.filter(
      (tarea: any) => tarea.estado === 'Done' || tarea.estado === 'Completada'
    );
  }
}