import { Server, Socket } from 'socket.io';
import type { PlayerInput, ScoreEvent, RaceState, PlayerState, RaceResults, LeaderboardEntry } from '@escapesquid/shared';

interface Room {
  id: string;
  code: string;
  hostId: string;
  players: Map<string, {
    socket: Socket;
    name: string;
    character: string;
    ready: boolean;
    state: PlayerState;
    bestCombo: number;
    obstaclesAvoided: number;
  }>;
  status: 'waiting' | 'countdown' | 'racing' | 'finished';
  seed: number;
  raceStartTime: number;
  raceTimer: ReturnType<typeof setInterval> | null;
  timeRemaining: number;
}

function generateCode(length: number): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < length; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export class RoomManager {
  private rooms = new Map<string, Room>();
  private playerRooms = new Map<string, string>();
  private leaderboard: LeaderboardEntry[] = [];
  private io: Server;

  constructor(io: Server) {
    this.io = io;
  }

  getRoomCount(): number {
    return this.rooms.size;
  }

  getLeaderboard(): LeaderboardEntry[] {
    return this.leaderboard.slice(0, 20);
  }

  createRoom(socket: Socket, name: string, character: string): void {
    const code = generateCode(6);
    const roomId = `room_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

    const playerState: PlayerState = {
      id: socket.id,
      name,
      character: character as 'female' | 'male',
      lane: 1,
      positionZ: 0,
      isJumping: false,
      isSliding: false,
      score: 0,
      combo: 0,
      coins: 0,
      alive: true,
    };

    const room: Room = {
      id: roomId,
      code,
      hostId: socket.id,
      players: new Map(),
      status: 'waiting',
      seed: Math.floor(Math.random() * 1000000),
      raceStartTime: 0,
      raceTimer: null,
      timeRemaining: 60,
    };

    room.players.set(socket.id, {
      socket,
      name,
      character,
      ready: false,
      state: playerState,
      bestCombo: 0,
      obstaclesAvoided: 0,
    });

    this.rooms.set(roomId, room);
    this.playerRooms.set(socket.id, roomId);
    socket.join(roomId);

    socket.emit('room:created', {
      roomId,
      code,
      players: [{ id: socket.id, name, character, ready: false }],
      hostId: socket.id,
    });
  }

  joinRoom(socket: Socket, code: string, name: string, character: string): void {
    const room = this.findRoomByCode(code);
    if (!room) {
      socket.emit('error', 'Room not found');
      return;
    }
    if (room.players.size >= 2) {
      socket.emit('error', 'Room is full');
      return;
    }
    if (room.status !== 'waiting') {
      socket.emit('error', 'Race already in progress');
      return;
    }

    const playerState: PlayerState = {
      id: socket.id,
      name,
      character: character as 'female' | 'male',
      lane: 1,
      positionZ: 0,
      isJumping: false,
      isSliding: false,
      score: 0,
      combo: 0,
      coins: 0,
      alive: true,
    };

    room.players.set(socket.id, {
      socket,
      name,
      character,
      ready: false,
      state: playerState,
      bestCombo: 0,
      obstaclesAvoided: 0,
    });

    this.playerRooms.set(socket.id, room.id);
    socket.join(room.id);

    const playersArr = Array.from(room.players.entries()).map(([id, p]) => ({
      id,
      name: p.name,
      character: p.character,
      ready: p.ready,
    }));

    socket.emit('room:joined', {
      roomId: room.id,
      code: room.code,
      players: playersArr,
      hostId: room.hostId,
    });

    socket.to(room.id).emit('room:player-joined', {
      id: socket.id,
      name,
      character,
    });
  }

  playerReady(socket: Socket): void {
    const room = this.getPlayerRoom(socket.id);
    if (!room) return;

    const player = room.players.get(socket.id);
    if (!player) return;

    player.ready = true;
    this.io.to(room.id).emit('room:player-ready', socket.id);

    const allReady = Array.from(room.players.values()).every((p) => p.ready);
    if (allReady && room.players.size >= 1) {
      this.startCountdown(room);
    }
  }

  private startCountdown(room: Room): void {
    room.status = 'countdown';
    let count = 3;

    this.io.to(room.id).emit('race:countdown', count);

    const interval = setInterval(() => {
      count--;
      if (count > 0) {
        this.io.to(room.id).emit('race:countdown', count);
      } else {
        clearInterval(interval);
        this.startRace(room);
      }
    }, 1000);
  }

  private startRace(room: Room): void {
    room.status = 'racing';
    room.raceStartTime = Date.now();
    room.timeRemaining = 60;

    const players: Record<string, PlayerState> = {};
    for (const [id, p] of room.players) {
      p.state.score = 0;
      p.state.combo = 0;
      p.state.coins = 0;
      p.state.lane = 1;
      p.state.positionZ = 0;
      p.state.alive = true;
      players[id] = p.state;
    }

    const raceState: RaceState = {
      roomId: room.id,
      seed: room.seed,
      status: 'racing',
      timeRemaining: 60,
      currentLevel: 'marina-bay',
      players,
    };

    this.io.to(room.id).emit('race:start', raceState);

    room.raceTimer = setInterval(() => {
      const elapsed = (Date.now() - room.raceStartTime) / 1000;
      room.timeRemaining = Math.max(0, 60 - elapsed);

      let currentLevel: 'marina-bay' | 'gardens' | 'sentosa' = 'marina-bay';
      if (elapsed >= 40) currentLevel = 'sentosa';
      else if (elapsed >= 20) currentLevel = 'gardens';

      this.io.to(room.id).emit('race:update', {
        timeRemaining: room.timeRemaining,
        currentLevel,
      });

      if (room.timeRemaining <= 0) {
        this.endRace(room);
      }
    }, 1000);
  }

  private endRace(room: Room): void {
    if (room.raceTimer) {
      clearInterval(room.raceTimer);
      room.raceTimer = null;
    }

    room.status = 'finished';

    const rankings = Array.from(room.players.entries())
      .map(([id, p]) => ({
        playerId: id,
        name: p.name,
        score: p.state.score,
        coins: p.state.coins,
        obstaclesAvoided: p.obstaclesAvoided,
        bestCombo: p.bestCombo,
        levelsCompleted: 3,
      }))
      .sort((a, b) => b.score - a.score);

    const results: RaceResults = {
      rankings,
      winner: rankings[0]?.playerId || '',
    };

    for (const r of rankings) {
      this.addToLeaderboard(r.name, r.score);
    }

    this.io.to(room.id).emit('race:finished', results);
  }

  handleInput(socket: Socket, input: PlayerInput): void {
    const room = this.getPlayerRoom(socket.id);
    if (!room || room.status !== 'racing') return;

    const player = room.players.get(socket.id);
    if (!player) return;

    if (input.type === 'lane-change' && input.value !== undefined) {
      player.state.lane = Math.max(0, Math.min(2, input.value));
    } else if (input.type === 'jump') {
      player.state.isJumping = true;
      setTimeout(() => { player.state.isJumping = false; }, 600);
    } else if (input.type === 'slide') {
      player.state.isSliding = true;
      setTimeout(() => { player.state.isSliding = false; }, 800);
    }

    socket.to(room.id).emit('race:player-update', {
      id: socket.id,
      lane: player.state.lane,
      isJumping: player.state.isJumping,
      isSliding: player.state.isSliding,
    });
  }

  handleScoreEvent(socket: Socket, event: ScoreEvent): void {
    const room = this.getPlayerRoom(socket.id);
    if (!room || room.status !== 'racing') return;

    const player = room.players.get(socket.id);
    if (!player) return;

    const SCORING: Record<string, number> = {
      coin: 10,
      'obstacle-avoid': 25,
      'perfect-jump': 40,
      'golden-orchid': 100,
      'destination-token': 150,
      'level-complete': 200,
      collision: -50,
    };

    const basePoints = SCORING[event.type] || 0;

    if (event.type === 'collision') {
      player.state.combo = 0;
      player.state.score = Math.max(0, player.state.score + basePoints);
    } else {
      player.state.combo++;
      if (player.state.combo > player.bestCombo) {
        player.bestCombo = player.state.combo;
      }

      let multiplier = 1;
      if (player.state.combo >= 20) multiplier = 3;
      else if (player.state.combo >= 10) multiplier = 2;
      else if (player.state.combo >= 5) multiplier = 1.5;

      player.state.score += Math.round(basePoints * multiplier);

      if (event.type === 'coin') player.state.coins++;
      if (event.type === 'obstacle-avoid' || event.type === 'perfect-jump') {
        player.obstaclesAvoided++;
      }
    }

    this.io.to(room.id).emit('race:player-update', {
      id: socket.id,
      score: player.state.score,
      combo: player.state.combo,
      coins: player.state.coins,
    });
  }

  handleDisconnect(socket: Socket): void {
    const room = this.getPlayerRoom(socket.id);
    if (!room) return;

    room.players.delete(socket.id);
    this.playerRooms.delete(socket.id);

    socket.to(room.id).emit('room:player-left', socket.id);

    if (room.players.size === 0) {
      if (room.raceTimer) clearInterval(room.raceTimer);
      this.rooms.delete(room.id);
    }
  }

  private findRoomByCode(code: string): Room | undefined {
    for (const room of this.rooms.values()) {
      if (room.code === code.toUpperCase()) return room;
    }
    return undefined;
  }

  private getPlayerRoom(playerId: string): Room | undefined {
    const roomId = this.playerRooms.get(playerId);
    if (!roomId) return undefined;
    return this.rooms.get(roomId);
  }

  private addToLeaderboard(name: string, score: number): void {
    this.leaderboard.push({ name, score, date: new Date().toISOString() });
    this.leaderboard.sort((a, b) => b.score - a.score);
    if (this.leaderboard.length > 100) {
      this.leaderboard = this.leaderboard.slice(0, 100);
    }
  }
}
