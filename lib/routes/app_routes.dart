import 'package:currency/pages/chart_page.dart';
import 'package:currency/pages/home_page.dart';
import 'package:currency/pages/new_event_page.dart';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

final RouteObserver<ModalRoute<void>> routeObserver =
    RouteObserver<ModalRoute<void>>();

class AppRoutes {
  static final GoRouter router = GoRouter(
    observers: [routeObserver],
    initialLocation: '/',
    routes: [
      // GoRoute(path: '/', builder: (context, state) => const TabPage()),
      GoRoute(path: '/', builder: (context, state) => const HomePage()),
      GoRoute(
        path: '/newEvent',
        builder: (context, state) => const NewEventPage(),
      ),
      GoRoute(path: '/chart', builder: (context, state) => const ChartPage())
    ],
  );
}
