import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { ExploreContainerComponentModule } from "../explore-container/explore-container.module";
import { IonicModule, ModalController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskFormModalComponent } from '../task-form-modal/task-form-modal.component';
import { TaskDetailsModalComponent } from '../task-details-modal/task-details-modal.component';
import { addIcons } from 'ionicons';
import { createOutline, trashOutline, eyeOutline } from 'ionicons/icons';
// Para llamar al servicio a la hora de mover la Tarea a Doing o a Done, y al objeto Tarea
import { TaskService, Tarea } from '../core/services/task.service';
import { TaskLayoutComponent } from '../task-layout/task-layout.component';

@Component({
  standalone: true,
  selector: 'app-todo',
  templateUrl: './todo.page.html',
  styleUrls: ['./todo.page.scss'],
  imports: [IonicModule, CommonModule, FormsModule, ExploreContainerComponentModule, TaskDetailsModalComponent, TaskLayoutComponent],
  encapsulation: ViewEncapsulation.None // Permite que los estilos de este archivo salgan al DOM global
})
export class TodoPage implements OnInit {
  input: string = '';
  listaTareas: any[] = [];
  botonConfirmacion: any[] = [];
  // Variables para el diseño del mensaje de confirmación
  modalConfirmacionEliminar = false;
  tareaSeleccionada: any = null;
  mostrarModalDetalles = false;
  tareaActual: any = null;
  // Variables para el diseño del modal de las opciones para mover la tarea
  modalOpcionesMoverTarea: boolean = false;
  tareaActualSeleccionada: Tarea | null = null;


  constructor(private modalTaskController: ModalController, private taskService: TaskService) {
    addIcons({
      'create-outline': createOutline,
      'trash-outline': trashOutline,
      'eye-outline': eyeOutline
    });
  }

  ngOnInit() {
    this.cargarTareas();// recogemos las tareas aquí

    // Escucha cuando se añade una nueva tarea para refrescar la lista
    this.taskService.nuevaTarea.subscribe(() => {
      this.cargarTareas();
    });
  }

  cargarTareas() {
    // Mostramos todas las tareas desde el servicio
    this.listaTareas = this.taskService.mostrarTareas();
  }

  aniadirTareas(NuevaTarea: any) {
    // Asignamos valores por defecto a la tarea
    if (!NuevaTarea.estado)
      NuevaTarea.estado = 'ToDo';

    if (NuevaTarea.progreso === undefined)
      NuevaTarea.progreso = 0;

    // Registramos en el servicio central y refrescamos la vista
    this.taskService.aniadirTarea(NuevaTarea);
    this.taskService.mostrarTareas();
  }


  async modalEditaTareas(tarea: any) {
    console.log("Formulario modal de Tarea");
     const modalTask = await this.modalTaskController.create({
      component: TaskFormModalComponent,
      cssClass: 'task-form-modal.component.scss',
      componentProps: {
        tareaSeleccionada: tarea, //le pasamos la tarea seleccionada
      }
    });

    await modalTask.present();

    const {data, role } = await modalTask.onDidDismiss();// al cerrar el modal recogemos los datos

    if (role === 'confirm' && data)
      this.taskService.editarTarea(data);
  }

  ejecutarEditarTarea(tareaActualSeleccionada: any) {
    // Abrimos el formulario del modal para editar la tarea seleccionada
    if (tareaActualSeleccionada) {
      console.log("Formulario editar tarea "+tareaActualSeleccionada.nombre);
      this.modalEditaTareas(tareaActualSeleccionada);
    }
  }


/* Métodos que pertenecen al mensaje de confirmación del modal */
  modalEliminaTarea(tarea: any) {
    this.tareaSeleccionada = tarea;
    this.modalConfirmacionEliminar = true;
  }

  cancelarEliminar() {
    this.modalConfirmacionEliminar = false;
    this.tareaSeleccionada = null;
  }

  confirmarEliminar() {
    if (this.tareaSeleccionada)
      this.ejecutarEliminarTarea(this.tareaSeleccionada);
    this.cancelarEliminar();
  }


  ejecutarEliminarTarea(tareaActualSeleccionada: any) {
    console.log("Tarea seleccionada a eliminar: "+tareaActualSeleccionada.nombre);
    this.taskService.eliminarTarea(tareaActualSeleccionada);
  }

  async mostrarDetallesTarea(tareaActualSeleccionada: any) {
      console.log("Detalles de tarea "+tareaActualSeleccionada.nombre+" mostrados");
      const detallesTarea = await this.modalTaskController.create({
        component: TaskDetailsModalComponent,
        componentProps: {tareaSeleccionada: tareaActualSeleccionada}
      });

      await detallesTarea.present();
  }

  /* Métodos para las opciones de mover la tarea de ToDo a Doing, Done o Cancelar */

  modalMoverTarea(tareaActualSeleccionada: any) {
    this.tareaSeleccionada = tareaActualSeleccionada;
    this.modalOpcionesMoverTarea = true;
  }

  cancelarMoverTarea() {
    this.modalOpcionesMoverTarea = false;
    this.tareaSeleccionada = null;
  }

  cambioEstado(nuevoEstadoTarea: 'Doing' | 'Done') {
    if (this.tareaSeleccionada) {
      // Actualizamos la tarea actual
      this.tareaSeleccionada.estado = nuevoEstadoTarea;

      // Porcentaje ajustado según si la tarea está En Progreso o Completada
      if (nuevoEstadoTarea === 'Doing')
        this.tareaSeleccionada.progreso = this.cargarBarraProgreso(this.tareaSeleccionada);

      if (nuevoEstadoTarea === 'Done')
        this.tareaSeleccionada.progreso = 100;

      // Notificamos al servicio y refrescamos la vista ToDo
      this.taskService.editarTarea(this.tareaSeleccionada);
      this.taskService.mostrarTareas();
    }

    // Cerra el modal/popover de mover
    this.modalOpcionesMoverTarea = false;
  }

  /* Realizamos el cálculo temporal de la barra de progreso */
  cargarBarraProgreso(tarea: any): number {
    if(!tarea.fechaCreacion || !tarea.fechaLimite) return 1;

    let fechaActual = new Date();
    fechaActual.setHours(0, 0, 0, 0);

    let fechaCreacion = new Date(tarea.fechaCreacion);
    let fechaLimite = new Date(tarea.fechaLimite);

    let tiempoTranscurrido = fechaActual.getTime() - fechaCreacion.getTime();
    let tiempoTotal = fechaLimite.getTime() - fechaCreacion.getTime();

    if (tiempoTranscurrido >= tiempoTotal) return 99;
    if (tiempoTranscurrido <= 0) return 1;

    let factorTiempo = tiempoTranscurrido / tiempoTotal;
    let porcentaje = Math.round(factorTiempo * 98) + 1;

    let progreso = Math.min(Math.max(porcentaje, 1), 99);
    return progreso; // devolvemos el valor del porcentaje de barra de progreso
  }
}
